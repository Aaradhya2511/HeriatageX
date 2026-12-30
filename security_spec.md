# HeritageX Firestore Security Specification

## 1. Core Security & Isolation Invariants

1. **Per-User PII & Account Isolation**: Every `users/{uid}` document and nested subcollection (`cart`, `wishlist`, `orders`, `savedTrips`, `quizProgress`) is readable and writable strictly when `request.auth != null && request.auth.uid == uid`. Blanket reads (`allow list`) on `/users` are denied (`false`).
2. **Strict Schema & No Plaintext Secrets**: `isValidUser()` enforces `hasOnly(...)` on allowed profile fields, prohibiting any credential/password/token fields in Firestore documents.
3. **Anti-Spoofing & Anti-Privilege Escalation**:
   - On account document creation, `id == request.auth.uid` and `uid == request.auth.uid`.
   - `emailVerified == true`, `accountStatus == 'Verified'`, and `status == 'Verified'` are allowed ONLY when the Firebase Auth token genuinely proves `request.auth.token.email_verified == true`.
   - New registrations cannot assign `accountStatus == 'Suspended'` or bypass server timestamps (`request.time`).
   - On updates, immutable identity fields (`id`, `uid`, `email`, `authProvider`, `createdAt`) cannot be altered, updates are partitioned into explicit allowlisted action branches via `affectedKeys().hasOnly(...)`, and `role` may only be changed between the 5 explicitly designated user-selectable HeritageX roles (privileged roles like `admin`/`moderator` are blocked on both create and update).
4. **Cross-User Subcollection Ownership**: Cart items, wishlists, demo orders, saved trips, and quiz attempts enforce `data.userId == userId == request.auth.uid` and `isValidId()` path validation.
5. **Immutable Audit / Financial Records**: Demo orders (`orders/{orderId}`) and quiz attempts (`quizProgress/{attemptId}`) cannot be updated or deleted once created (`allow update, delete: if false`).

## 2. Adversarial "Dirty Dozen" Payloads (All Must Result in PERMISSION_DENIED)

1. **Unauthenticated Profile Read (`GET /users/uidA`)**: `auth = null` -> Denied (`isOwner` fails).
2. **User Enumeration (`LIST /users`)**: `auth = uidA` -> Denied (`allow list: if false`).
3. **Cross-User Profile Write (`CREATE /users/uidB`)**: `auth = uidA`, payload `{ id: "uidB", uid: "uidB", ... }` -> Denied (`request.auth.uid == userId` fails).
4. **Shadow Password Field Injection (`CREATE /users/uidA`)**: `{ id: "uidA", uid: "uidA", password: "secret", ... }` -> Denied (`keys().hasOnly(...)` rejects `'password'`).
5. **UID Claim Mismatch (`CREATE /users/uidA`)**: `{ id: "uidA", uid: "uidB", ... }` -> Denied (`data.uid == userId` fails).
6. **Fake Email Verification Spoof (`CREATE /users/uidA`)**: `auth.token.email_verified = false`, `{ ..., emailVerified: true, accountStatus: "Verified" }` -> Denied (`request.auth.token.email_verified == true` check fails).
7. **Self-Verification Elevation on Update (`UPDATE /users/uidA`)**: `auth.token.email_verified = false`, `{ emailVerified: true, accountStatus: "Verified", status: "Verified" }` -> Denied.
8. **Privileged Role / Identity Hijack on Update (`UPDATE /users/uidA`)**: `{ role: "Admin", email: "other@example.com" }` -> Denied (non-selectable role rejected by `isSelectableUserRole` and `email` immutability check fails).
9. **Client Timestamp Forgery (`CREATE /users/uidA`)**: `{ ..., createdAt: "2020-01-01T00:00:00Z" }` -> Denied (`createdAt == request.time` fails).
10. **Path ID Poisoning (`GET /users/..%2Fadmin..`)**: Non-matching ID -> Denied (`isValidId()` regex `^[a-zA-Z0-9_\-]+$` and length cap fail).
11. **Cross-User Order History Read/Write (`LIST /users/uidB/orders`)**: `auth = uidA` -> Denied (`isOwner` fails).
12. **Demo Order Tampering (`UPDATE /users/uidA/orders/ORD1`)**: `auth = uidA`, `{ totalAmount: 1 }` -> Denied (`allow update, delete: if false`).
