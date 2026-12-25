import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  verifyPasswordResetCode,
  confirmPasswordReset,
  ActionCodeSettings,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, OperationType, reportFirestoreError } from '../lib/firebase.ts';
import { USER_AVATAR } from '../data/heritageData.ts';

export interface ScholarUser {
  id: string;
  name: string;
  email: string;
  scholarId: string;
  role: string;
  badge: string;
  registryNumber: string;
  department: string;
  institution: string;
  avatar: string;
  memberSince: string;
  status: 'Verified' | 'Pending Review' | 'Guest';
  savedMonumentsCount: number;
  contributionsCount: number;
  fellowshipLevel: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const DEMO_USERS: ScholarUser[] = [
  {
    id: 'aaradhy-chaudhari',
    name: 'Aaradhy Chaudhari',
    email: 'aaradhy6.chaudhari8b@gmail.com',
    scholarId: 'ASI-SC-8821',
    role: 'Scholar Citizen',
    badge: 'ASI Gold Fellow',
    registryNumber: '#IN-8821',
    department: 'Western Deccan & Epigraphy Cell',
    institution: 'Archaeological Survey of India (ASI)',
    avatar: USER_AVATAR,
    memberSince: 'October 2022',
    status: 'Verified',
    savedMonumentsCount: 28,
    contributionsCount: 14,
    fellowshipLevel: 'Senior Epigraphist Fellow',
  },
  {
    id: 'meenakshi-sundaram',
    name: 'Dr. Meenakshi Sundaram',
    email: 'meenakshi.sundaram@heritagex.gov.in',
    scholarId: 'UNESCO-TN-4190',
    role: 'Chief Epigraphist & Dravidian Architecture Chair',
    badge: 'UNESCO Archival Chair',
    registryNumber: '#IN-4190',
    department: 'Southern Dynasties & Chola Temple Studies',
    institution: 'National Epigraphy Council & Madurai Kamaraj University',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    memberSince: 'March 2021',
    status: 'Verified',
    savedMonumentsCount: 64,
    contributionsCount: 52,
    fellowshipLevel: 'Distinguished Archival Scholar',
  },
  {
    id: 'vikram-rawal',
    name: 'Vikramaditya Rawal',
    email: 'vikram.rawal@craftguild.org',
    scholarId: 'GI-WB-2048',
    role: 'GI Artisan Guild Trustee & Living Traditions Curator',
    badge: 'National Master Artisan Trustee',
    registryNumber: '#IN-2048',
    department: 'Handloom, Metallurgy & Traditional Crafts',
    institution: 'All India Handicrafts & Handlooms Board',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    memberSince: 'January 2023',
    status: 'Verified',
    savedMonumentsCount: 41,
    contributionsCount: 38,
    fellowshipLevel: 'Master Artisan Trustee',
  },
];

interface AuthActionResult {
  success: boolean;
  notFound?: boolean;
  message?: string;
}

interface AuthContextType {
  user: ScholarUser | null;
  firebaseUser: FirebaseUser | null;
  isAuthenticated: boolean;
  authReady: boolean;
  isLoading: boolean;
  authError: string | null;
  demoUsers: ScholarUser[];
  login: (emailOrId: string, password?: string) => Promise<AuthActionResult>;
  loginWithDemo: (demoUserId: string) => Promise<AuthActionResult>;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  verifyResetCode: (oobCode: string) => Promise<{ valid: boolean; email?: string; message?: string }>;
  confirmNewPassword: (oobCode: string, newPassword: string) => Promise<AuthActionResult>;
  signup: (formData: {
    name: string;
    email: string;
    role: string;
    institution: string;
    password?: string;
  }) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  updateProfile: (
    updatedFields: Partial<
      Pick<ScholarUser, 'name' | 'institution' | 'department' | 'avatar' | 'savedMonumentsCount' | 'contributionsCount'>
    >
  ) => Promise<AuthActionResult>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'heritagex_scholar_auth_session';

function buildProfilePayload(fbUser: FirebaseUser, matchedDemo?: ScholarUser): ScholarUser {
  const randomRegNum = Math.floor(1000 + Math.random() * 9000);
  if (matchedDemo) {
    return {
      ...matchedDemo,
      id: fbUser.uid,
      email: fbUser.email || matchedDemo.email,
      status: 'Verified',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
  }
  return {
    id: fbUser.uid,
    name: (fbUser.displayName || fbUser.email?.split('@')[0] || 'Scholar Citizen').slice(0, 120),
    email: (fbUser.email || '').slice(0, 160),
    scholarId: `ASI-SC-${randomRegNum}`,
    role: 'Scholar Citizen',
    badge: 'ASI Certified Fellow',
    registryNumber: `#IN-${randomRegNum}`,
    department: 'National Archival Registry',
    institution: 'Archaeological Survey of India',
    avatar: fbUser.photoURL || USER_AVATAR,
    memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    status: 'Verified',
    savedMonumentsCount: 0,
    contributionsCount: 0,
    fellowshipLevel: 'Certified Research Fellow',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<ScholarUser | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Clean up any legacy spoofed local session until Firebase Auth confirms identity
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthError(null);

      if (fbUser) {
        const userPath = `users/${fbUser.uid}`;
        try {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const snap = await getDoc(userDocRef);

          if (snap.exists()) {
            const data = snap.data() as ScholarUser;
            setUser(data);
            try {
              localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...data, createdAt: undefined, updatedAt: undefined }));
            } catch {
              // ignore storage errors
            }
          } else {
            const matchedDemo = DEMO_USERS.find(
              (d) => d.email.toLowerCase() === fbUser.email?.toLowerCase()
            );
            const newUserDoc = buildProfilePayload(fbUser, matchedDemo);
            await setDoc(userDocRef, newUserDoc);
            setUser(newUserDoc);
            try {
              localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...newUserDoc, createdAt: undefined, updatedAt: undefined }));
            } catch {
              // ignore storage errors
            }
          }
        } catch (err) {
          const friendlyMsg = reportFirestoreError(
            err,
            OperationType.GET,
            userPath,
            'Signed in, but could not load your scholar profile from Cloud Firestore.'
          );
          setAuthError(friendlyMsg);
          // Still expose minimal authenticated user identity from Firebase Auth without fake privileges
          setUser({
            id: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Scholar Citizen',
            email: fbUser.email || '',
            scholarId: 'ASI-PENDING',
            role: 'Scholar Citizen',
            badge: 'Authenticated User',
            registryNumber: '#IN-PENDING',
            department: 'National Archival Registry',
            institution: 'HeritageX Member',
            avatar: fbUser.photoURL || USER_AVATAR,
            memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            status: 'Pending Review',
            savedMonumentsCount: 0,
            contributionsCount: 0,
            fellowshipLevel: 'Member',
          });
        }
      } else {
        setUser(null);
        try {
          localStorage.removeItem(AUTH_STORAGE_KEY);
        } catch {
          // ignore storage errors
        }
      }

      setAuthReady(true);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Login using Firebase Authentication & Cloud Firestore profile lookup
  const login = async (emailOrId: string, password = ''): Promise<AuthActionResult> => {
    const clean = emailOrId.trim();
    if (!clean) {
      return { success: false, message: 'Please enter your Archival Email or Scholar ID.' };
    }
    if (!password) {
      return { success: false, message: 'Please enter your Archival Security Passcode.' };
    }

    let targetEmail = clean;
    const demoMatch = DEMO_USERS.find(
      (d) =>
        d.scholarId.toLowerCase() === clean.toLowerCase() ||
        d.registryNumber.toLowerCase() === clean.toLowerCase() ||
        d.email.toLowerCase() === clean.toLowerCase()
    );
    if (demoMatch) {
      targetEmail = demoMatch.email;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, targetEmail, password);
      const uid = userCredential.user.uid;
      const userPath = `users/${uid}`;

      try {
        const userDocRef = doc(db, 'users', uid);
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          setUser(snap.data() as ScholarUser);
        } else {
          const seededProfile = buildProfilePayload(userCredential.user, demoMatch);
          await setDoc(userDocRef, seededProfile);
          setUser(seededProfile);
        }
      } catch (fsErr) {
        const msg = reportFirestoreError(
          fsErr,
          OperationType.GET,
          userPath,
          'Authenticated, but could not synchronize profile with Firestore.'
        );
        setAuthError(msg);
      }

      return { success: true };
    } catch (err: unknown) {
      const fbErr = err as { code?: string; message?: string };
      console.error('Firebase Auth Login Error:', fbErr.code, fbErr.message);

      if (fbErr.code === 'auth/user-not-found' || fbErr.code === 'auth/invalid-email') {
        return {
          success: false,
          notFound: true,
          message: 'No archival account found for this email address. Please register below.',
        };
      }

      if (fbErr.code === 'auth/wrong-password') {
        return {
          success: false,
          notFound: false,
          message: 'Incorrect security passcode. Please try again or use password reset.',
        };
      }

      if (fbErr.code === 'auth/invalid-credential') {
        return {
          success: false,
          notFound: true,
          message:
            'Invalid email or passcode. Check your credentials, reset your passcode, or register a new account.',
        };
      }

      if (fbErr.code === 'auth/too-many-requests') {
        return {
          success: false,
          notFound: false,
          message: 'Temporarily locked due to multiple failed attempts. Please wait a moment and try again.',
        };
      }

      if (fbErr.code === 'auth/operation-not-allowed') {
        return {
          success: false,
          notFound: false,
          message:
            'Email/Password sign-in is not enabled in Firebase Console yet. Enable it under Authentication > Sign-in method.',
        };
      }

      if (fbErr.code === 'auth/network-request-failed') {
        return {
          success: false,
          notFound: false,
          message: 'Network error while reaching Firebase Authentication. Please check your connection.',
        };
      }

      return {
        success: false,
        notFound: false,
        message: fbErr.message || 'Authentication failed. Please verify your credentials.',
      };
    }
  };

  // Demo login uses real Firebase Authentication without local state spoofing on failure.
  const loginWithDemo = async (demoUserId: string): Promise<AuthActionResult> => {
    const demo = DEMO_USERS.find((u) => u.id === demoUserId) || DEMO_USERS[0];
    const demoPassword = 'HeritageX@2026';

    try {
      const cred = await signInWithEmailAndPassword(auth, demo.email, demoPassword);
      const userDocRef = doc(db, 'users', cred.user.uid);
      const snap = await getDoc(userDocRef);
      if (snap.exists()) {
        setUser(snap.data() as ScholarUser);
      } else {
        const seeded = buildProfilePayload(cred.user, demo);
        await setDoc(userDocRef, seeded);
        setUser(seeded);
      }
      return { success: true, message: `Signed in as ${demo.name} via Firebase Auth.` };
    } catch (err: unknown) {
      const fbErr = err as { code?: string; message?: string };

      if (fbErr.code === 'auth/user-not-found') {
        try {
          const newCred = await createUserWithEmailAndPassword(auth, demo.email, demoPassword);
          const seeded = buildProfilePayload(newCred.user, demo);
          await setDoc(doc(db, 'users', newCred.user.uid), seeded);
          setUser(seeded);
          return { success: true, message: `Created & signed into demo account (${demo.email}).` };
        } catch (createErr: unknown) {
          const cErr = createErr as { code?: string; message?: string };
          return {
            success: false,
            message:
              cErr.code === 'auth/operation-not-allowed'
                ? 'Enable Email/Password authentication in Firebase Console to use demo accounts.'
                : cErr.message || 'Could not provision demo account in Firebase Authentication.',
          };
        }
      }

      if (fbErr.code === 'auth/operation-not-allowed') {
        return {
          success: false,
          message:
            'Email/Password sign-in is disabled in Firebase Console. Enable it under Authentication > Sign-in method.',
        };
      }

      if (fbErr.code === 'auth/invalid-credential' || fbErr.code === 'auth/wrong-password') {
        return {
          success: false,
          message: `Demo account (${demo.email}) already exists with a different password or requires manual sign-in. No local fallback session was created for security.`,
        };
      }

      return {
        success: false,
        message: fbErr.message || 'Demo sign-in failed against Firebase Authentication.',
      };
    }
  };

  // Real Firebase Auth password reset email with continue URL pointing back to HeritageX
  const resetPassword = async (email: string): Promise<AuthActionResult> => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      return { success: false, message: 'Please enter your registered archival email address.' };
    }

    const actionCodeSettings: ActionCodeSettings | undefined =
      typeof window !== 'undefined' && window.location.origin
        ? {
            url: `${window.location.origin}/?tab=login`,
            handleCodeInApp: false,
          }
        : undefined;

    try {
      if (actionCodeSettings) {
        try {
          await sendPasswordResetEmail(auth, cleanEmail, actionCodeSettings);
        } catch (redirectErr: unknown) {
          const rErr = redirectErr as { code?: string };
          if (rErr.code === 'auth/unauthorized-continue-uri' || rErr.code === 'auth/invalid-continue-uri') {
            // Gracefully fall back if current origin isn't added to Firebase Console Authorized domains yet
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
          'If an account exists for this email address, a Firebase password reset link has been sent to your inbox.',
      };
    } catch (err: unknown) {
      const fbErr = err as { code?: string; message?: string };
      console.error('Firebase Password Reset Error:', fbErr.code, fbErr.message);

      if (fbErr.code === 'auth/invalid-email') {
        return { success: false, message: 'Please enter a valid email address.' };
      }
      if (fbErr.code === 'auth/too-many-requests') {
        return {
          success: false,
          message: 'Too many reset requests. Please wait a few minutes before trying again.',
        };
      }
      if (fbErr.code === 'auth/network-request-failed') {
        return {
          success: false,
          message: 'Network error while sending reset email. Please check your connection.',
        };
      }
      if (fbErr.code === 'auth/user-not-found') {
        // Avoid email enumeration in UI copy
        return {
          success: true,
          message:
            'If an account exists for this email address, a Firebase password reset link has been sent to your inbox.',
        };
      }

      return {
        success: false,
        message: fbErr.message || 'Could not send password reset email. Please try again.',
      };
    }
  };

  // Validate password reset oobCode from email link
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
      const fbErr = err as { code?: string; message?: string };
      if (fbErr.code === 'auth/expired-action-code') {
        return {
          valid: false,
          message: 'This password reset link has expired. Please request a new reset email.',
        };
      }
      if (fbErr.code === 'auth/invalid-action-code') {
        return {
          valid: false,
          message: 'This password reset link is invalid or has already been used.',
        };
      }
      if (fbErr.code === 'auth/user-disabled') {
        return {
          valid: false,
          message: 'This account has been disabled. Please contact support.',
        };
      }
      return {
        valid: false,
        message: fbErr.message || 'Could not validate this password reset link.',
      };
    }
  };

  // Confirm new password using Firebase Auth oobCode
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
        message: 'Your password has been updated. You can now sign in with your new passcode.',
      };
    } catch (err: unknown) {
      const fbErr = err as { code?: string; message?: string };
      if (fbErr.code === 'auth/expired-action-code') {
        return {
          success: false,
          message: 'This reset link expired before completion. Please request a new link.',
        };
      }
      if (fbErr.code === 'auth/invalid-action-code') {
        return {
          success: false,
          message: 'This reset link is invalid or was already used.',
        };
      }
      if (fbErr.code === 'auth/weak-password') {
        return {
          success: false,
          message: 'Password is too weak. Please choose a stronger password (at least 6 characters).',
        };
      }
      return {
        success: false,
        message: fbErr.message || 'Could not update password. Please request a new reset link.',
      };
    }
  };

  // Sign up creates user in Firebase Auth and profile in Cloud Firestore
  const signup = async (formData: {
    name: string;
    email: string;
    role: string;
    institution: string;
    password?: string;
  }): Promise<AuthActionResult> => {
    const email = formData.email.trim();
    const password = formData.password || '';
    const cleanName = formData.name.trim();
    const cleanInstitution = formData.institution.trim();
    const cleanRole = formData.role.trim();

    if (!cleanName) {
      return { success: false, message: 'Please enter your full name.' };
    }
    if (!email) {
      return { success: false, message: 'Please provide a valid email address.' };
    }
    if (!password || password.length < 6) {
      return { success: false, message: 'Security passcode must be at least 6 characters long.' };
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const uid = cred.user.uid;
      const randomRegNum = Math.floor(2000 + Math.random() * 8000);

      const newScholarUser: ScholarUser = {
        id: uid,
        name: cleanName.slice(0, 120),
        email: email.slice(0, 160),
        scholarId: `ASI-SC-${randomRegNum}`,
        role: (cleanRole || 'Heritage Traveler & Citizen Scholar').slice(0, 100),
        badge: 'ASI Certified Scholar',
        registryNumber: `#IN-${randomRegNum}`,
        department: (cleanInstitution
          ? `${cleanInstitution} Research Cell`
          : 'National Archival Registry'
        ).slice(0, 120),
        institution: (cleanInstitution || 'Archaeological Survey of India').slice(0, 140),
        avatar: USER_AVATAR,
        memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        status: 'Verified',
        savedMonumentsCount: 0,
        contributionsCount: 0,
        fellowshipLevel: 'Certified Research Fellow',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', uid), newScholarUser);
      setUser(newScholarUser);
      return { success: true };
    } catch (err: unknown) {
      const fbErr = err as { code?: string; message?: string };
      console.error('Firebase Auth Signup Error:', fbErr.code, fbErr.message);

      if (fbErr.code === 'auth/email-already-in-use') {
        return {
          success: false,
          message: 'An archival account with this email already exists. Please sign in instead.',
        };
      }
      if (fbErr.code === 'auth/weak-password') {
        return {
          success: false,
          message: 'Security passcode is too weak. Please use at least 6 characters.',
        };
      }
      if (fbErr.code === 'auth/invalid-email') {
        return {
          success: false,
          message: 'Invalid email address format. Please enter a valid email.',
        };
      }
      if (fbErr.code === 'auth/operation-not-allowed') {
        return {
          success: false,
          message:
            'Email/Password sign-up is disabled in Firebase Console. Enable it under Authentication > Sign-in method.',
        };
      }

      return {
        success: false,
        message: fbErr.message || 'Failed to create archival account in database.',
      };
    }
  };

  // Sign out from Firebase Auth
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Sign out warning:', err);
    }
    setUser(null);
    setFirebaseUser(null);
    setAuthError(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  // Allow updating only non-privileged profile fields (matches firestore.rules allowlist)
  const updateProfile = async (
    updatedFields: Partial<
      Pick<ScholarUser, 'name' | 'institution' | 'department' | 'avatar' | 'savedMonumentsCount' | 'contributionsCount'>
    >
  ): Promise<AuthActionResult> => {
    if (!firebaseUser || !user) {
      return { success: false, message: 'You must be signed in to update your profile.' };
    }

    const sanitized: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    const nextStatePatch: Partial<ScholarUser> = {};

    if (updatedFields.name !== undefined) {
      const cleanName = updatedFields.name.trim().slice(0, 120);
      if (!cleanName) {
        return { success: false, message: 'Display name cannot be empty.' };
      }
      sanitized.name = cleanName;
      nextStatePatch.name = cleanName;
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
          message: 'Avatar URL must start with https://, http://, or be left empty to keep your default.',
        };
      }
      const finalAvatar = cleanAvatar || USER_AVATAR;
      sanitized.avatar = finalAvatar;
      nextStatePatch.avatar = finalAvatar;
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

    const userPath = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), sanitized);
      setUser((prev) => {
        if (!prev) return prev;
        const merged = { ...prev, ...nextStatePatch };
        try {
          localStorage.setItem(
            AUTH_STORAGE_KEY,
            JSON.stringify({ ...merged, createdAt: undefined, updatedAt: undefined })
          );
        } catch {
          // ignore storage errors
        }
        return merged;
      });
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

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isAuthenticated: Boolean(firebaseUser && user),
        authReady,
        isLoading,
        authError,
        demoUsers: DEMO_USERS,
        login,
        loginWithDemo,
        resetPassword,
        verifyResetCode,
        confirmNewPassword,
        signup,
        logout,
        updateProfile,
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
