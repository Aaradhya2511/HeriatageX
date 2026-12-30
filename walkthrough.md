# Security Summary

**Reviewed Files**: 14
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Hardcoded Demo Credentials & PII Leak | `src/context/AuthContext.tsx` | Legacy `DEMO_USERS` block | A personal email address, photo URL, and static demo password (`HeritageX@2026`) were shipped in client source code alongside 1-click sign-in helpers. | High | Fixed | Removed `DEMO_USERS`, static passwords, `loginWithDemo`, and personal email/avatar literals completely. Replaced with genuine Firebase email/password and Google OAuth authentication. |
| Default Logged-In Card Preview Across Devices | `src/components/LoginPage.tsx` | Legacy line 202 (`DEMO_USERS[0]`) | Unauthenticated browsers rendered the first hardcoded user's name, ID, photo, and "Active" badge on initial load without verifying session state. | High | Fixed | Added a 3-state auth gate (`loading`, `authenticated`, `unauthenticated`) and replaced the guest fallback with a neutral Guest Preview card. |
| LocalStorage Session Spoofing & Residual Cache | `src/context/AuthContext.tsx` | Legacy `AUTH_STORAGE_KEY` | User profile JSON was cached in `localStorage`, bypassing strict per-browser session lifecycle isolation and retaining stale user metadata. | Medium | Fixed | Removed custom session storage reads/writes, scrubbed legacy keys on startup, and wired Firebase `browserLocalPersistence` vs `browserSessionPersistence` cleanly. |
| Cross-User State Residue on Sign-Out / Switch | `src/components/CartDrawer.tsx` | `useEffect` on `user` | Checkout form fields and simulated order receipts were not cleared synchronously when switching accounts or signing out. | Medium | Fixed | Added reactive reset hooks tied to `user?.id` and `authReady` in `CartDrawer.tsx` alongside immediate state clearance in `UserDataContext.tsx`. |
| Unverified Email Claim & Self-Verification Risk | `firestore.rules` | `/users/{userId}` rules | Rules previously did not restrict `emailVerified: true` / `accountStatus: 'Verified'` writes against the Firebase Auth token's verified email claim. | Medium | Fixed | Enforced `request.auth.token.email_verified == true` before `emailVerified: true` or `'Verified'` status can be written on create or update, and restricted allowed profile keys. |
| Header Auth Loading Flash & Personal Avatar URL | `src/components/Header.tsx`, `src/data/heritageData.ts` | Header profile block & line 4 | Header flashed unauthenticated buttons during Firebase session initialization and `heritageData.ts` exported a personal image URL. | Low | Fixed | Added a loading skeleton state while `authState === 'loading'`, monogram initials fallback when no photo URL exists, and removed `USER_AVATAR`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Per-Device Session Persistence | `src/lib/firebase.ts`, `src/context/AuthContext.tsx` | Uses Firebase Auth's isolated browser storage (`browserLocalPersistence` or `browserSessionPersistence`) keyed to explicit sign-in actions and `onAuthStateChanged`. |
| Google & Password Registration | `src/context/AuthContext.tsx`, `src/components/LoginPage.tsx` | Uses `GoogleAuthProvider` (`prompt: 'select_account'`) with `signInWithPopup` and `createUserWithEmailAndPassword` + `updateProfile` + `sendEmailVerification`. Never stores plaintext passwords. |
| Firestore Ownership & Input Bounds | `firestore.rules`, `firebase-blueprint.json` | Enforces `request.auth != null && request.auth.uid == userId`, `isValidId()`, field allowlists, type/size checks, and immutable fields (`id`, `uid`, `email`, `role`, `authProvider`, `createdAt`). |
| Server-Side AI Secret Handling | `server.ts` | `GEMINI_API_KEY` stays strictly in backend `process.env` and is never exposed to client bundles. |

### Dependency Audit Note
- `bun audit` on `bun.lock` reported transitive advisories (`vite`, `@grpc/grpc-js`, `body-parser`, `qs`, `ws`, `websocket-driver`) present in upstream framework/SDK dependencies; no custom secrets or unsafe client overrides are exposed.

---

## PoC Verification

### Scenario 1: Opening the Published Site on a Fresh Browser / Separate Device
- **Adversarial Condition (Before Fix)**: Visiting the site on a fresh device with no Firebase session evaluated `displayUser = user || DEMO_USERS[0]` in `LoginPage.tsx` and displayed 1-click sign-in buttons containing a real personal email (`aaradhy6...`), avatar URL, and static password in the client bundle.
- **Patched Execution Path**:
  1. `App.tsx` mounts `AuthProvider` (`src/context/AuthContext.tsx`), which initializes `authReady = false`, `authState = 'loading'`, and scrubs any legacy `heritagex_scholar_auth_session` key.
  2. Firebase `onAuthStateChanged(auth, callback)` runs against the device's clean IndexedDB store and emits `fbUser = null`, transitioning `authState` to `'unauthenticated'` and `isAuthenticated = false`.
  3. `Header.tsx` and `LoginPage.tsx` read `authState === 'unauthenticated'`, rendering `Sign In` / `Create Account` buttons and a neutral `GUEST / Not Signed In` pass preview with zero pre-populated personal identity or demo shortcuts.

### Scenario 2: Attempting to Forge `emailVerified: true` or Write Another User's Profile
- **Adversarial Payload**: An unverified user (`uidA`, `request.auth.token.email_verified == false`) attempts `updateDoc(doc(db, 'users', 'uidA'), { emailVerified: true, accountStatus: 'Verified' })` or writes `doc(db, 'users', 'uidB')`.
- **Patched Execution Path**:
  1. Cross-user write to `users/uidB` fails immediately at `isOwner(userId)` (`request.auth.uid == userId`) in `firestore.rules`.
  2. Self-elevation update to `users/uidA` evaluates both update action branches in `firestore.rules`: Action A rejects `emailVerified` and `accountStatus` via `affectedKeys().hasOnly(...)`, and Action B rejects via `isEmailTokenVerified()` (`request.auth.token.email_verified == true`), returning `PERMISSION_DENIED`.
