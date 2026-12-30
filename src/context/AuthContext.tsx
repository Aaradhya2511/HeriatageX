import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User as FirebaseUser,
  signInWithEmailAndPassword,
  signInWithPopup,
  createUserWithEmailAndPassword,
  updateProfile as updateFirebaseProfile,
  sendEmailVerification,
  applyActionCode,
  sendPasswordResetEmail,
  verifyPasswordResetCode,
  confirmPasswordReset,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  ActionCodeSettings,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider, OperationType, reportFirestoreError } from '../lib/firebase.ts';
import { DEFAULT_USER_ROLE, isPrivilegedRole, isSelectableUserRole } from '../constants/roles.ts';
import { deleteOwnedStorageAvatar, uploadProfileAvatar } from '../lib/profileStorage.ts';

export type AuthState = 'loading' | 'authenticated' | 'unauthenticated';
export type AccountStatus = 'Verified' | 'Pending Verification' | 'Suspended';

export interface ScholarUser {
  id: string;
  uid: string;
  displayName: string;
  name: string;
  email: string;
  photoURL: string;
  avatar: string;
  emailVerified: boolean;
  authProvider: 'password' | 'google.com';
  accountStatus: AccountStatus;
  scholarId: string;
  role: string;
  badge: string;
  registryNumber: string;
  department: string;
  institution: string;
  memberSince: string;
  status: 'Verified' | 'Pending Review' | 'Guest';
  savedMonumentsCount: number;
  contributionsCount: number;
  fellowshipLevel: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuthActionResult {
  success: boolean;
  notFound?: boolean;
  cancelled?: boolean;
  popupBlocked?: boolean;
  verificationEmailSent?: boolean;
  message?: string;
}

interface AuthContextType {
  user: ScholarUser | null;
  firebaseUser: FirebaseUser | null;
  authState: AuthState;
  isAuthenticated: boolean;
  authReady: boolean;
  isLoading: boolean;
  emailVerified: boolean;
  isGoogleUser: boolean;
  authError: string | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<AuthActionResult>;
  loginWithGoogle: (rememberMe?: boolean) => Promise<AuthActionResult>;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  verifyResetCode: (oobCode: string) => Promise<{ valid: boolean; email?: string; message?: string }>;
  confirmNewPassword: (oobCode: string, newPassword: string) => Promise<AuthActionResult>;
  applyVerificationCode: (oobCode: string) => Promise<AuthActionResult>;
  resendVerificationEmail: () => Promise<AuthActionResult>;
  refreshEmailVerification: () => Promise<AuthActionResult & { verified?: boolean }>;
  signup: (formData: {
    name: string;
    email: string;
    password: string;
    acceptedTerms: boolean;
    role?: string;
    institution?: string;
    rememberMe?: boolean;
  }) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  updateProfile: (
    updatedFields: Partial<
      Pick<
        ScholarUser,
        'name' | 'role' | 'institution' | 'department' | 'avatar' | 'savedMonumentsCount' | 'contributionsCount'
      >
    >
  ) => Promise<AuthActionResult>;
  uploadAvatarPhoto: (
    file: File,
    onProgress?: (percent: number) => void
  ) => Promise<{ success: boolean; url?: string; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LEGACY_AUTH_STORAGE_KEY = 'heritagex_scholar_auth_session';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function deterministicSuffix(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) % 9000;
  }
  return String(1000 + Math.abs(hash));
}

function resolveProviderId(fbUser: FirebaseUser): 'password' | 'google.com' {
  const isGoogle = fbUser.providerData?.some((p) => p.providerId === 'google.com');
  return isGoogle ? 'google.com' : 'password';
}

function pickSafeDisplayName(
  fbUser: FirebaseUser,
  candidates: Array<string | null | undefined>
): string {
  for (const candidate of candidates) {
    const trimmed = (candidate || '').trim();
    if (trimmed && trimmed !== fbUser.uid) {
      return trimmed.slice(0, 120);
    }
  }
  const emailHandle = (fbUser.email || '').split('@')[0]?.trim();
  if (emailHandle && emailHandle !== fbUser.uid) {
    return emailHandle.slice(0, 120);
  }
  return 'User';
}

function buildNewUserProfile(
  fbUser: FirebaseUser,
  overrides?: { name?: string; role?: string; institution?: string; authProvider?: 'password' | 'google.com' }
): ScholarUser {
  const provider = overrides?.authProvider ?? resolveProviderId(fbUser);
  const regCode = deterministicSuffix(fbUser.uid);
  const cleanName = pickSafeDisplayName(fbUser, [overrides?.name, fbUser.displayName]);
  const cleanEmail = (fbUser.email || '').trim().slice(0, 160);
  const cleanPhoto = (fbUser.photoURL || '').trim().slice(0, 1000);
  const cleanInstitution = (overrides?.institution || 'Independent Heritage Member').trim().slice(0, 140);
  const requestedRole = (overrides?.role || '').trim().slice(0, 100);
  const cleanRole = isSelectableUserRole(requestedRole) ? requestedRole : DEFAULT_USER_ROLE;
  const verified = Boolean(fbUser.emailVerified);

  return {
    id: fbUser.uid,
    uid: fbUser.uid,
    displayName: cleanName,
    name: cleanName,
    email: cleanEmail,
    photoURL: cleanPhoto,
    avatar: cleanPhoto,
    emailVerified: verified,
    authProvider: provider,
    accountStatus: verified ? 'Verified' : 'Pending Verification',
    scholarId: `ASI-SC-${regCode}`,
    role: cleanRole,
    badge: verified ? 'Verified Member' : 'Verification Pending',
    registryNumber: `#IN-${regCode}`,
    department:
      cleanInstitution && cleanInstitution !== 'Independent Heritage Member'
        ? `${cleanInstitution} Cell`.slice(0, 120)
        : 'National Archival Registry',
    institution: cleanInstitution,
    memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    status: verified ? 'Verified' : 'Pending Review',
    savedMonumentsCount: 0,
    contributionsCount: 0,
    fellowshipLevel: 'Citizen Scholar',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

function normalizeUserDoc(raw: Partial<ScholarUser>, fbUser: FirebaseUser): ScholarUser {
  const regCode = deterministicSuffix(fbUser.uid);
  const verified = Boolean(fbUser.emailVerified);
  const provider = raw.authProvider ?? resolveProviderId(fbUser);
  const resolvedName = pickSafeDisplayName(fbUser, [raw.displayName, raw.name, fbUser.displayName]);
  const hasExplicitAvatar = typeof raw.avatar === 'string' || typeof raw.photoURL === 'string';
  const resolvedPhoto = hasExplicitAvatar
    ? ((raw.avatar || raw.photoURL || '') as string).trim().slice(0, 1000)
    : (fbUser.photoURL || '').trim().slice(0, 1000);

  return {
    id: fbUser.uid,
    uid: raw.uid || fbUser.uid,
    displayName: resolvedName,
    name: resolvedName,
    email: (raw.email || fbUser.email || '').slice(0, 160),
    photoURL: resolvedPhoto,
    avatar: resolvedPhoto,
    emailVerified: verified,
    authProvider: provider,
    accountStatus: raw.accountStatus === 'Suspended' ? 'Suspended' : verified ? 'Verified' : 'Pending Verification',
    scholarId: raw.scholarId || `ASI-SC-${regCode}`,
    role: raw.role || DEFAULT_USER_ROLE,
    badge: verified ? (raw.badge && raw.badge !== 'Verification Pending' ? raw.badge : 'Verified Member') : 'Verification Pending',
    registryNumber: raw.registryNumber || `#IN-${regCode}`,
    department: raw.department || 'National Archival Registry',
    institution: raw.institution || 'Independent Heritage Member',
    memberSince: raw.memberSince || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    status: verified ? 'Verified' : 'Pending Review',
    savedMonumentsCount: typeof raw.savedMonumentsCount === 'number' ? raw.savedMonumentsCount : 0,
    contributionsCount: typeof raw.contributionsCount === 'number' ? raw.contributionsCount : 0,
    fellowshipLevel: raw.fellowshipLevel || 'Citizen Scholar',
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function getActionCodeSettings(tab: 'login' | 'verify' = 'login'): ActionCodeSettings | undefined {
  if (typeof window === 'undefined' || !window.location.origin) return undefined;
  return {
    url: `${window.location.origin}/?tab=${tab}`,
    handleCodeInApp: false,
  };
}

async function sendVerificationWithFallback(fbUser: FirebaseUser): Promise<boolean> {
  const settings = getActionCodeSettings('login');
  try {
    if (settings) {
      try {
        await sendEmailVerification(fbUser, settings);
        return true;
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code;
        if (code === 'auth/unauthorized-continue-uri' || code === 'auth/invalid-continue-uri') {
          await sendEmailVerification(fbUser);
          return true;
        }
        throw err;
      }
    }
    await sendEmailVerification(fbUser);
    return true;
  } catch (err) {
    console.warn('Could not send verification email:', err);
    return false;
  }
}

function mapFirebaseAuthError(
  err: unknown,
  action: 'signin' | 'signup' | 'google' | 'reset' | 'verify'
): AuthActionResult {
  const code = (err as { code?: string })?.code || '';

  switch (code) {
    case 'auth/invalid-email':
      return { success: false, message: 'Please enter a valid email address.' };
    case 'auth/user-disabled':
      return { success: false, message: 'This account has been disabled. Please contact support for assistance.' };
    case 'auth/user-not-found':
      if (action === 'reset') {
        return {
          success: true,
          message:
            'If an account exists for this email address, a password reset link has been sent to your inbox.',
        };
      }
      return {
        success: false,
        notFound: true,
        message: 'No account was found with this email address. You can create a new account below.',
      };
    case 'auth/wrong-password':
      return {
        success: false,
        message: 'Incorrect password. Please try again or reset your password.',
      };
    case 'auth/invalid-credential':
      return {
        success: false,
        notFound: true,
        message: 'The email or password you entered is incorrect. Please check your details or create a new account.',
      };
    case 'auth/email-already-in-use':
      return {
        success: false,
        message: 'An account with this email address already exists. Please sign in instead.',
      };
    case 'auth/weak-password':
      return {
        success: false,
        message: 'Password is too weak. Use at least 6 characters with a mix of letters and numbers.',
      };
    case 'auth/too-many-requests':
      return {
        success: false,
        message: 'Too many attempts were made. Please wait a few minutes and try again.',
      };
    case 'auth/network-request-failed':
      return {
        success: false,
        message: 'Unable to reach the authentication service due to a network error. Please check your connection.',
      };
    case 'auth/popup-blocked':
      return {
        success: false,
        popupBlocked: true,
        message: 'The Google sign-in window was blocked by your browser. Allow popups for this site and try again.',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        success: false,
        cancelled: true,
        message: 'Google sign-in was cancelled before completing. Click Continue with Google whenever you are ready.',
      };
    case 'auth/account-exists-with-different-credential':
      return {
        success: false,
        message:
          'An account already exists with this email address using a different sign-in method. Try signing in with your email and password.',
      };
    case 'auth/unauthorized-domain':
      return {
        success: false,
        message:
          'Google sign-in is not yet authorized for this web domain in Firebase Authentication settings.',
      };
    case 'auth/operation-not-allowed':
      return {
        success: false,
        message:
          action === 'google'
            ? 'Google sign-in is currently disabled in Firebase Authentication configuration.'
            : 'Email and password authentication is currently disabled in Firebase Authentication configuration.',
      };
    case 'auth/expired-action-code':
      return {
        success: false,
        message: 'This link has expired. Please request a fresh email link.',
      };
    case 'auth/invalid-action-code':
      return {
        success: false,
        message: 'This link is invalid or has already been used.',
      };
    case 'auth/requires-recent-login':
      return {
        success: false,
        message: 'For your security, please sign out and sign back in before retrying this change.',
      };
    default:
      if (action === 'google') {
        return { success: false, message: 'Could not complete Google sign-in. Please try again.' };
      }
      if (action === 'signup') {
        return { success: false, message: 'Could not create your account right now. Please try again.' };
      }
      if (action === 'reset') {
        return { success: false, message: 'Could not send a password reset email right now. Please try again.' };
      }
      if (action === 'verify') {
        return { success: false, message: 'Could not verify this action link. Please request a new email.' };
      }
      return { success: false, message: 'Sign-in could not be completed. Please verify your details and try again.' };
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<ScholarUser | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Authoritative Firebase Auth listener — strictly isolated per device/browser profile
  useEffect(() => {
    try {
      // Purge any legacy spoofed/cached session storage object from earlier builds
      localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }

    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      setAuthError(null);

      if (!fbUser) {
        setFirebaseUser(null);
        setUser(null);
        setAuthReady(true);
        setIsLoading(false);
        return;
      }

      setFirebaseUser(fbUser);
      const userPath = `users/${fbUser.uid}`;

      try {
        const userDocRef = doc(db, 'users', fbUser.uid);
        const snap = await getDoc(userDocRef);
        if (!active) return;

        if (snap.exists()) {
          const raw = snap.data() as Partial<ScholarUser>;
          const normalized = normalizeUserDoc(raw, fbUser);
          // Sync verified flag into Firestore once Firebase Auth confirms emailVerified
          if (fbUser.emailVerified && (!raw.emailVerified || raw.accountStatus !== 'Verified' || raw.status !== 'Verified')) {
            try {
              await updateDoc(userDocRef, {
                emailVerified: true,
                accountStatus: 'Verified',
                status: 'Verified',
                updatedAt: serverTimestamp(),
              });
            } catch {
              // non-fatal sync warning
            }
          }
          if (active) setUser(normalized);
        } else {
          const createdProfile = buildNewUserProfile(fbUser);
          await setDoc(userDocRef, createdProfile);
          if (active) setUser(createdProfile);
        }
      } catch (err) {
        const friendlyMsg = reportFirestoreError(
          err,
          OperationType.GET,
          userPath,
          'Signed in, but could not load your profile from Cloud Firestore.'
        );
        if (active) {
          setAuthError(friendlyMsg);
          setUser(normalizeUserDoc({}, fbUser));
        }
      } finally {
        if (active) {
          setAuthReady(true);
          setIsLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const applySessionPersistence = async (rememberMe: boolean) => {
    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
    } catch (err) {
      console.warn('Persistence configuration fallback:', err);
    }
  };

  // Manual Email/Password Login
  const login = async (email: string, password: string, rememberMe = true): Promise<AuthActionResult> => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      return { success: false, message: 'Please enter your email address.' };
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    if (!password) {
      return { success: false, message: 'Please enter your password.' };
    }

    try {
      await applySessionPersistence(rememberMe);
      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const fbUser = userCredential.user;
      const userPath = `users/${fbUser.uid}`;

      try {
        const userDocRef = doc(db, 'users', fbUser.uid);
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          const normalized = normalizeUserDoc(snap.data() as Partial<ScholarUser>, fbUser);
          setUser(normalized);
        } else {
          const newProfile = buildNewUserProfile(fbUser, { authProvider: 'password' });
          await setDoc(userDocRef, newProfile);
          setUser(newProfile);
        }
      } catch (fsErr) {
        const msg = reportFirestoreError(
          fsErr,
          OperationType.GET,
          userPath,
          'Signed in, but could not synchronize your profile with Cloud Firestore.'
        );
        setAuthError(msg);
      }

      return { success: true };
    } catch (err: unknown) {
      return mapFirebaseAuthError(err, 'signin');
    }
  };

  // Google Sign-In / Registration via Firebase GoogleAuthProvider
  const loginWithGoogle = async (rememberMe = true): Promise<AuthActionResult> => {
    try {
      await applySessionPersistence(rememberMe);
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      const userPath = `users/${fbUser.uid}`;

      try {
        const userDocRef = doc(db, 'users', fbUser.uid);
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          // Returning Google user — preserve existing profile document, never create duplicates
          const existing = snap.data() as Partial<ScholarUser>;
          const normalized = normalizeUserDoc(existing, fbUser);
          if (fbUser.emailVerified && (!existing.emailVerified || existing.accountStatus !== 'Verified')) {
            try {
              await updateDoc(userDocRef, {
                emailVerified: true,
                accountStatus: 'Verified',
                status: 'Verified',
                updatedAt: serverTimestamp(),
              });
            } catch {
              // ignore non-critical verification sync error
            }
          }
          setUser(normalized);
          return { success: true, message: `Welcome back, ${normalized.displayName}.` };
        }

        // First-time Google user — create corresponding Firestore user document using UID
        const newProfile = buildNewUserProfile(fbUser, { authProvider: 'google.com' });
        await setDoc(userDocRef, newProfile);
        setUser(newProfile);
        return { success: true, message: `Account created and signed in as ${newProfile.displayName}.` };
      } catch (fsErr) {
        const msg = reportFirestoreError(
          fsErr,
          OperationType.WRITE,
          userPath,
          'Signed in with Google, but could not create or load your Firestore profile.'
        );
        setAuthError(msg);
        return {
          success: true,
          message: 'Signed in with Google, though profile sync encountered a database permission or network issue.',
        };
      }
    } catch (err: unknown) {
      return mapFirebaseAuthError(err, 'google');
    }
  };

  // Manual Email/Password Registration
  const signup = async (formData: {
    name: string;
    email: string;
    password: string;
    acceptedTerms: boolean;
    role?: string;
    institution?: string;
    rememberMe?: boolean;
  }): Promise<AuthActionResult> => {
    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();
    const password = formData.password || '';
    const requestedRole = (formData.role || DEFAULT_USER_ROLE).trim();
    const cleanInstitution = (formData.institution || 'Independent Heritage Member').trim();

    if (!cleanName || cleanName.length < 2) {
      return { success: false, message: 'Please enter your full name (at least 2 characters).' };
    }
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }
    if (!isSelectableUserRole(requestedRole) || isPrivilegedRole(requestedRole)) {
      return {
        success: false,
        message: 'Please select one of the supported HeritageX community roles.',
      };
    }
    if (!formData.acceptedTerms) {
      return { success: false, message: 'Please accept the Terms of Service and Privacy Policy to register.' };
    }

    const cleanRole = requestedRole;

    try {
      await applySessionPersistence(formData.rememberMe !== false);
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      const fbUser = cred.user;

      // Update Firebase Auth displayName immediately
      try {
        await updateFirebaseProfile(fbUser, { displayName: cleanName.slice(0, 120) });
      } catch (profileErr) {
        console.warn('Could not update Firebase displayName:', profileErr);
      }

      // Create Firestore profile document keyed by authenticated UID (never store plaintext password)
      const newProfile = buildNewUserProfile(fbUser, {
        name: cleanName,
        role: cleanRole,
        institution: cleanInstitution,
        authProvider: 'password',
      });

      try {
        await setDoc(doc(db, 'users', fbUser.uid), newProfile);
        setUser(newProfile);
      } catch (fsErr) {
        const msg = reportFirestoreError(
          fsErr,
          OperationType.CREATE,
          `users/${fbUser.uid}`,
          'Account created, but we could not initialize your profile record in Cloud Firestore.'
        );
        setAuthError(msg);
      }

      // Send email verification link
      const verificationEmailSent = await sendVerificationWithFallback(fbUser);

      return {
        success: true,
        verificationEmailSent,
        message: verificationEmailSent
          ? 'Account created! A verification email has been sent to your inbox.'
          : 'Account created! Check your account status below to send or confirm your verification email.',
      };
    } catch (err: unknown) {
      return mapFirebaseAuthError(err, 'signup');
    }
  };

  // Password reset via Firebase Auth sendPasswordResetEmail
  const resetPassword = async (email: string): Promise<AuthActionResult> => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return { success: false, message: 'Please enter a valid registered email address.' };
    }

    const actionCodeSettings = getActionCodeSettings('login');

    try {
      if (actionCodeSettings) {
        try {
          await sendPasswordResetEmail(auth, cleanEmail, actionCodeSettings);
        } catch (redirectErr: unknown) {
          const rErr = redirectErr as { code?: string };
          if (
            rErr.code === 'auth/unauthorized-continue-uri' ||
            rErr.code === 'auth/invalid-continue-uri'
          ) {
            await sendPasswordResetEmail(auth, cleanEmail);
          } else {
            throw redirectErr;
          }
        }
      } else {
        await sendPasswordResetEmail(auth, cleanEmail);
      }
      return {
        success: true,
        message:
          'If an account exists for this email address, a password reset link has been sent to your inbox.',
      };
    } catch (err: unknown) {
      return mapFirebaseAuthError(err, 'reset');
    }
  };

  const verifyResetCode = async (
    oobCode: string
  ): Promise<{ valid: boolean; email?: string; message?: string }> => {
    const cleanCode = oobCode.trim();
    if (!cleanCode) {
      return { valid: false, message: 'Password reset link is missing or malformed.' };
    }
    try {
      const email = await verifyPasswordResetCode(auth, cleanCode);
      return { valid: true, email };
    } catch (err: unknown) {
      const mapped = mapFirebaseAuthError(err, 'reset');
      return { valid: false, message: mapped.message };
    }
  };

  const confirmNewPassword = async (
    oobCode: string,
    newPassword: string
  ): Promise<AuthActionResult> => {
    if (!oobCode.trim()) {
      return { success: false, message: 'Missing password reset verification code.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters long.' };
    }
    try {
      await confirmPasswordReset(auth, oobCode.trim(), newPassword);
      return {
        success: true,
        message: 'Your password has been updated. You can now sign in with your new password.',
      };
    } catch (err: unknown) {
      return mapFirebaseAuthError(err, 'reset');
    }
  };

  const applyVerificationCode = async (oobCode: string): Promise<AuthActionResult> => {
    const cleanCode = oobCode.trim();
    if (!cleanCode) {
      return { success: false, message: 'Email verification link is missing or invalid.' };
    }
    try {
      await applyActionCode(auth, cleanCode);
      if (auth.currentUser) {
        await auth.currentUser.reload();
        const reloaded = auth.currentUser;
        setFirebaseUser(reloaded);
        if (reloaded.emailVerified) {
          try {
            await updateDoc(doc(db, 'users', reloaded.uid), {
              emailVerified: true,
              accountStatus: 'Verified',
              status: 'Verified',
              updatedAt: serverTimestamp(),
            });
          } catch {
            // non-fatal sync
          }
          setUser((prev) =>
            prev
              ? {
                  ...prev,
                  emailVerified: true,
                  accountStatus: 'Verified',
                  status: 'Verified',
                  badge: prev.badge === 'Verification Pending' ? 'Verified Member' : prev.badge,
                }
              : prev
          );
        }
      }
      return {
        success: true,
        message: 'Your email address has been verified.',
      };
    } catch (err: unknown) {
      return mapFirebaseAuthError(err, 'verify');
    }
  };

  const resendVerificationEmail = async (): Promise<AuthActionResult> => {
    const current = auth.currentUser;
    if (!current) {
      return { success: false, message: 'Please sign in first to resend a verification email.' };
    }
    if (current.emailVerified) {
      return { success: true, verificationEmailSent: false, message: 'Your email address is already verified.' };
    }
    const sent = await sendVerificationWithFallback(current);
    if (sent) {
      return {
        success: true,
        verificationEmailSent: true,
        message: `Verification email sent to ${current.email}. Please check your inbox and spam folder.`,
      };
    }
    return {
      success: false,
      verificationEmailSent: false,
      message: 'Could not send verification email right now. Please wait a minute before trying again.',
    };
  };

  const refreshEmailVerification = async (): Promise<AuthActionResult & { verified?: boolean }> => {
    const current = auth.currentUser;
    if (!current) {
      return { success: false, verified: false, message: 'Please sign in first.' };
    }
    try {
      await current.reload();
      const reloaded = auth.currentUser;
      if (!reloaded) {
        return { success: false, verified: false, message: 'Session ended. Please sign in again.' };
      }
      setFirebaseUser(reloaded);
      const isNowVerified = Boolean(reloaded.emailVerified);
      if (isNowVerified) {
        try {
          await updateDoc(doc(db, 'users', reloaded.uid), {
            emailVerified: true,
            accountStatus: 'Verified',
            status: 'Verified',
            updatedAt: serverTimestamp(),
          });
        } catch {
          // non-fatal sync
        }
        setUser((prev) =>
          prev
            ? {
                ...prev,
                emailVerified: true,
                accountStatus: 'Verified',
                status: 'Verified',
                badge: prev.badge === 'Verification Pending' ? 'Verified Member' : prev.badge,
              }
            : prev
        );
        return {
          success: true,
          verified: true,
          message: 'Email address verified! Your HeritageX account is now marked as Verified.',
        };
      }
      return {
        success: true,
        verified: false,
        message: 'Email is not verified yet. Open the verification link in your inbox, then click Refresh Status.',
      };
    } catch (err: unknown) {
      return { ...mapFirebaseAuthError(err, 'verify'), verified: false };
    }
  };

  // Authoritative Firebase Sign Out — clears local state cleanly without deleting Firestore data
  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Sign out warning:', err);
    }
    setUser(null);
    setFirebaseUser(null);
    setAuthError(null);
    try {
      localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const uploadAvatarPhoto = async (
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<{ success: boolean; url?: string; message?: string }> => {
    const currentFbUser = auth.currentUser;
    if (!currentFbUser || !user) {
      return { success: false, message: 'You must be signed in to upload a profile photo.' };
    }

    try {
      const downloadUrl = await uploadProfileAvatar(currentFbUser.uid, file, onProgress);
      return { success: true, url: downloadUrl };
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Could not upload profile photo.',
      };
    }
  };

  // Update non-privileged profile fields (enforced by firestore.rules)
  const updateProfile = async (
    updatedFields: Partial<
      Pick<
        ScholarUser,
        'name' | 'role' | 'institution' | 'department' | 'avatar' | 'savedMonumentsCount' | 'contributionsCount'
      >
    >
  ): Promise<AuthActionResult> => {
    const currentFbUser = auth.currentUser;
    if (!currentFbUser || !user) {
      return { success: false, message: 'You must be signed in to update your profile.' };
    }

    const sanitized: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    const nextStatePatch: Partial<ScholarUser> = {};
    const previousAvatar = user.avatar || user.photoURL || '';

    if (updatedFields.name !== undefined) {
      const cleanName = updatedFields.name.trim().slice(0, 120);
      if (!cleanName) {
        return { success: false, message: 'Display name cannot be empty.' };
      }
      sanitized.name = cleanName;
      sanitized.displayName = cleanName;
      nextStatePatch.name = cleanName;
      nextStatePatch.displayName = cleanName;
      try {
        await updateFirebaseProfile(currentFbUser, { displayName: cleanName });
      } catch {
        // non-fatal Auth profile update
      }
    }

    if (updatedFields.role !== undefined) {
      const cleanRole = updatedFields.role.trim().slice(0, 100);
      if (isPrivilegedRole(user.role) && cleanRole !== user.role) {
        return {
          success: false,
          message: 'Privileged system roles cannot be altered from self-service profile settings.',
        };
      }
      if (!isSelectableUserRole(cleanRole) || isPrivilegedRole(cleanRole)) {
        return {
          success: false,
          message: 'Please choose one of the supported HeritageX profile roles.',
        };
      }
      sanitized.role = cleanRole;
      nextStatePatch.role = cleanRole;
    }

    if (updatedFields.institution !== undefined) {
      const cleanInst = updatedFields.institution.trim().slice(0, 140);
      sanitized.institution = cleanInst;
      nextStatePatch.institution = cleanInst;
    }

    if (updatedFields.department !== undefined) {
      const cleanDept = updatedFields.department.trim().slice(0, 120);
      sanitized.department = cleanDept;
      nextStatePatch.department = cleanDept;
    }

    if (updatedFields.avatar !== undefined) {
      const cleanAvatar = updatedFields.avatar.trim().slice(0, 1000);
      if (cleanAvatar && !/^https?:\/\//i.test(cleanAvatar) && !cleanAvatar.startsWith('/')) {
        return {
          success: false,
          message: 'Invalid profile photo URL.',
        };
      }
      sanitized.avatar = cleanAvatar;
      sanitized.photoURL = cleanAvatar;
      nextStatePatch.avatar = cleanAvatar;
      nextStatePatch.photoURL = cleanAvatar;
      try {
        await updateFirebaseProfile(currentFbUser, { photoURL: cleanAvatar });
      } catch {
        // non-fatal Auth profile photo update
      }
    }

    if (updatedFields.savedMonumentsCount !== undefined) {
      const count = Math.max(0, Math.floor(updatedFields.savedMonumentsCount));
      sanitized.savedMonumentsCount = count;
      nextStatePatch.savedMonumentsCount = count;
    }

    if (updatedFields.contributionsCount !== undefined) {
      const count = Math.max(0, Math.floor(updatedFields.contributionsCount));
      sanitized.contributionsCount = count;
      nextStatePatch.contributionsCount = count;
    }

    const userPath = `users/${currentFbUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', currentFbUser.uid), sanitized);
      setUser((prev) => (prev ? { ...prev, ...nextStatePatch } : prev));
      if (updatedFields.avatar !== undefined && previousAvatar && previousAvatar !== sanitized.avatar) {
        void deleteOwnedStorageAvatar(currentFbUser.uid, previousAvatar);
      }
      return { success: true, message: 'Profile changes saved to Cloud Firestore.' };
    } catch (err) {
      const msg = reportFirestoreError(
        err,
        OperationType.UPDATE,
        userPath,
        'Could not save profile changes to Cloud Firestore.'
      );
      return { success: false, message: msg };
    }
  };

  const authState: AuthState = !authReady ? 'loading' : firebaseUser ? 'authenticated' : 'unauthenticated';
  const emailVerified = Boolean(firebaseUser?.emailVerified);
  const isGoogleUser = Boolean(firebaseUser && resolveProviderId(firebaseUser) === 'google.com');

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        authState,
        isAuthenticated: Boolean(authReady && firebaseUser && user),
        authReady,
        isLoading,
        emailVerified,
        isGoogleUser,
        authError,
        login,
        loginWithGoogle,
        resetPassword,
        verifyResetCode,
        confirmNewPassword,
        applyVerificationCode,
        resendVerificationEmail,
        refreshEmailVerification,
        signup,
        logout,
        updateProfile,
        uploadAvatarPhoto,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
