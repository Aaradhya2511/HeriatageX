import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App (idempotent)
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Authentication with explicit device-local persistence
export const auth = getAuth(app);
if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence).catch((err) => {
    console.warn('Could not set default browser-local auth persistence:', err);
  });
}

// Authoritative Google Auth provider forcing account picker on sign-in / account switching
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Initialize Cloud Firestore with explicit named database ID
export const db =
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);

// Initialize Firebase Storage with explicit bucket and bounded retry time
export const storage = firebaseConfig.storageBucket
  ? getStorage(app, `gs://${firebaseConfig.storageBucket.replace(/^gs:\/\//, '')}`)
  : getStorage(app);
storage.maxUploadRetryTime = 15000;
storage.maxOperationRetryTime = 15000;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
}

/**
 * Structured Firestore error handler matching the Firebase integration standard.
 * Logs full diagnostic context and throws a JSON-serialized error string.
 */
export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Logs structured Firestore errors without throwing, returning a clean user-facing message.
 */
export function reportFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  fallbackMessage = 'Could not sync with the cloud database. Please try again.'
): string {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error: ', JSON.stringify(errInfo));

  const code = (error as { code?: string })?.code || '';
  const message = errInfo.error.toLowerCase();

  if (code === 'permission-denied' || message.includes('missing or insufficient permissions')) {
    return 'Access denied by database security rules. Please ensure you are signed in to your account.';
  }
  if (code === 'unavailable' || message.includes('offline')) {
    return 'You appear to be offline. Changes could not be saved to the cloud database.';
  }
  if (code === 'resource-exhausted' || message.includes('quota exceeded')) {
    return 'Cloud database daily quota reached. Please try again later.';
  }
  return fallbackMessage;
}

/**
 * Generate a Firestore-safe document ID matching ^[a-zA-Z0-9_\-]+$ (max 128 chars).
 */
export function toSafeDocumentId(raw: string, prefix = 'item'): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!cleaned) {
    return `${prefix}-${Date.now()}`;
  }
  // Keep deterministic & bounded under 128 chars
  const maxBody = Math.max(1, 120 - prefix.length);
  const body = cleaned.slice(0, maxBody);
  return body.startsWith(`${prefix}-`) ? body.slice(0, 120) : `${prefix}-${body}`;
}

// Validate Firestore server connectivity on startup (non-blocking)
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: client is offline.');
    }
    // Permission-denied on the non-existent sentinel doc is expected under default-deny rules.
  }
}
testConnection();
