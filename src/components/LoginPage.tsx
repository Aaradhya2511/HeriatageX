import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { HERITAGE_LOGO } from '../data/heritageData.ts';
import {
  USER_SELECTABLE_ROLES,
  DEFAULT_USER_ROLE,
  isPrivilegedRole,
  getRoleDescription,
} from '../constants/roles.ts';
import { validateAvatarFile, verifyImageDecodable } from '../lib/profileStorage.ts';
import {
  ShieldCheck,
  Lock,
  Mail,
  User,
  Building,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Check,
  Landmark,
  RotateCcw,
  BadgeCheck,
  ShieldAlert,
  LogOut,
  Pencil,
  UserPlus,
  RefreshCw,
  Send,
  Users,
  Loader2,
  Upload,
  Camera,
  Trash2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface LoginPageProps {
  onNavigateToTab: (tabId: string) => void;
  onLoginSuccess?: () => void;
  initialMode?: 'signin' | 'signup' | 'forgot';
  resetOobCode?: string | null;
  verifyOobCode?: string | null;
  onClearResetCode?: () => void;
  onClearVerifyCode?: () => void;
}

function getInitials(name?: string | null): string {
  const clean = (name || '').trim();
  if (!clean) return 'HX';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too Short' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  barColor: string;
  textColor: string;
  checks: {
    minLength: boolean;
    hasMixedCase: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 6,
    hasMixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  if (!password || password.length < 6) {
    return {
      score: password ? 1 : 0,
      label: 'Too Short',
      barColor: 'bg-rose-500',
      textColor: 'text-rose-700 dark:text-rose-300',
      checks,
    };
  }

  let points = 1;
  if (password.length >= 8) points += 1;
  if (checks.hasMixedCase) points += 1;
  if (checks.hasNumber || checks.hasSymbol) points += 1;
  if (checks.hasNumber && checks.hasSymbol && password.length >= 10) points = 4;

  if (points <= 1) {
    return {
      score: 1,
      label: 'Weak',
      barColor: 'bg-rose-500',
      textColor: 'text-rose-700 dark:text-rose-300',
      checks,
    };
  }
  if (points === 2) {
    return {
      score: 2,
      label: 'Fair',
      barColor: 'bg-amber-500',
      textColor: 'text-amber-700 dark:text-amber-300',
      checks,
    };
  }
  if (points === 3) {
    return {
      score: 3,
      label: 'Good',
      barColor: 'bg-emerald-500',
      textColor: 'text-emerald-700 dark:text-emerald-300',
      checks,
    };
  }
  return {
    score: 4,
    label: 'Strong',
    barColor: 'bg-emerald-600',
    textColor: 'text-emerald-700 dark:text-emerald-300',
    checks,
  };
}

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.09A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.63H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.37l4.01-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.63l4.01 3.09C6.23 6.87 8.88 4.76 12 4.76z"
    />
  </svg>
);

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateToTab,
  onLoginSuccess,
  initialMode = 'signin',
  resetOobCode,
  verifyOobCode,
  onClearResetCode,
  onClearVerifyCode,
}) => {
  const {
    user,
    firebaseUser,
    authState,
    isAuthenticated,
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
  } = useAuth();
  useLanguage();

  const resolvedUserName = useMemo(() => {
    if (!user) return 'User';
    const uid = user.uid || user.id || firebaseUser?.uid || '';
    const candidates = [
      user.displayName,
      user.name,
      firebaseUser?.displayName,
      (user.email || firebaseUser?.email || '').split('@')[0],
    ];
    for (const candidate of candidates) {
      const clean = (candidate || '').trim();
      if (clean && clean !== uid) return clean;
    }
    return 'User';
  }, [user, firebaseUser]);

  const resolvedUserEmail = user?.email || firebaseUser?.email || '';
  const resolvedUserAvatar = user ? (user.avatar || user.photoURL || '') : (firebaseUser?.photoURL || '');

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot' | 'reset-confirm'>(
    resetOobCode ? 'reset-confirm' : initialMode
  );
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [noAccountFound, setNoAccountFound] = useState(false);
  const [successFeedback, setSuccessFeedback] = useState('');

  // Sign In Form State
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Sign Up Form State
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpRole, setSignUpRole] = useState<string>(DEFAULT_USER_ROLE);
  const [signUpInstitution, setSignUpInstitution] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpPasswordConfirm, setSignUpPasswordConfirm] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [showTermsSummary, setShowTermsSummary] = useState(false);

  // Forgot Password State
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotEmailSent, setForgotEmailSent] = useState(false);

  // Password Reset Confirmation State (?mode=resetPassword&oobCode=...)
  const [resetVerifying, setResetVerifying] = useState(false);
  const [resetCodeValid, setResetCodeValid] = useState(false);
  const [resetAccountEmail, setResetAccountEmail] = useState('');
  const [resetCodeError, setResetCodeError] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');
  const [newResetPasswordConfirm, setNewResetPasswordConfirm] = useState('');
  const [resetCompleted, setResetCompleted] = useState(false);

  // Email Verification Actions State
  const [verificationBusy, setVerificationBusy] = useState(false);
  const [verificationNotice, setVerificationNotice] = useState<{
    type: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);

  // Inline Edit Profile State
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileRole, setProfileRole] = useState<string>(DEFAULT_USER_ROLE);
  const [profileInstitution, setProfileInstitution] = useState('');
  const [profileDepartment, setProfileDepartment] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [stagedAvatarFile, setStagedAvatarFile] = useState<File | null>(null);
  const [stagedPreviewUrl, setStagedPreviewUrl] = useState<string | null>(null);
  const [avatarRemoved, setAvatarRemoved] = useState(false);
  const [avatarValidationError, setAvatarValidationError] = useState<string | null>(null);
  const [avatarUploadProgress, setAvatarUploadProgress] = useState<number | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (stagedPreviewUrl) {
        URL.revokeObjectURL(stagedPreviewUrl);
      }
    };
  }, [stagedPreviewUrl]);

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(signUpPassword),
    [signUpPassword]
  );

  // Respond cleanly when external navigation requests Sign In vs Create Account
  useEffect(() => {
    if (resetOobCode) return;
    setMode(initialMode);
    setErrorMessage('');
    setSuccessFeedback('');
    setNoAccountFound(false);
  }, [initialMode, resetOobCode]);

  // Handle Firebase ?mode=resetPassword&oobCode=...
  useEffect(() => {
    if (!resetOobCode) return;
    let cancelled = false;
    setMode('reset-confirm');
    setResetVerifying(true);
    setResetCodeError('');
    setResetCodeValid(false);
    setResetCompleted(false);
    setErrorMessage('');
    setSuccessFeedback('');

    verifyResetCode(resetOobCode)
      .then((res) => {
        if (cancelled) return;
        if (res.valid) {
          setResetCodeValid(true);
          setResetAccountEmail(res.email || '');
        } else {
          setResetCodeValid(false);
          setResetCodeError(res.message || 'This password reset link is invalid or expired.');
        }
      })
      .finally(() => {
        if (!cancelled) setResetVerifying(false);
      });

    return () => {
      cancelled = true;
    };
  }, [resetOobCode]);

  // Handle Firebase ?mode=verifyEmail&oobCode=...
  useEffect(() => {
    if (!verifyOobCode) return;
    let cancelled = false;
    setVerificationBusy(true);
    applyVerificationCode(verifyOobCode)
      .then((res) => {
        if (cancelled) return;
        if (res.success) {
          setSuccessFeedback(res.message || 'Your email address has been verified.');
          setVerificationNotice({
            type: 'success',
            text: res.message || 'Your email address is now verified.',
          });
        } else {
          setErrorMessage(res.message || 'Could not verify this email link.');
        }
        onClearVerifyCode?.();
      })
      .finally(() => {
        if (!cancelled) setVerificationBusy(false);
      });

    return () => {
      cancelled = true;
    };
  }, [verifyOobCode]);

  const clearStagedAvatarState = () => {
    if (stagedPreviewUrl) {
      URL.revokeObjectURL(stagedPreviewUrl);
    }
    setStagedAvatarFile(null);
    setStagedPreviewUrl(null);
    setAvatarValidationError(null);
    setAvatarUploadProgress(null);
  };

  const openProfileEditor = () => {
    if (!user) return;
    clearStagedAvatarState();
    setProfileName(resolvedUserName === 'User' ? '' : resolvedUserName);
    setProfileRole(user.role || DEFAULT_USER_ROLE);
    setProfileInstitution(user.institution || '');
    setProfileDepartment(user.department || '');
    setProfileAvatar(resolvedUserAvatar);
    setAvatarRemoved(false);
    setProfileFeedback(null);
    setEditingProfile(true);
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setAvatarValidationError(null);
    setProfileFeedback(null);

    const validation = validateAvatarFile(file);
    if (!validation.valid) {
      setAvatarValidationError(validation.error || 'Unsupported file.');
      return;
    }

    const nextObjectUrl = URL.createObjectURL(file);
    const decodable = await verifyImageDecodable(nextObjectUrl);
    if (!decodable) {
      URL.revokeObjectURL(nextObjectUrl);
      setAvatarValidationError(
        'The selected file could not be loaded as a valid image. Please try another JPG, JPEG, PNG, or WEBP file.'
      );
      return;
    }

    if (stagedPreviewUrl) {
      URL.revokeObjectURL(stagedPreviewUrl);
    }
    setStagedAvatarFile(file);
    setStagedPreviewUrl(nextObjectUrl);
    setAvatarRemoved(false);
  };

  const handleRemoveAvatarPhoto = () => {
    if (profileSaving) return;
    clearStagedAvatarState();
    setAvatarRemoved(true);
    setProfileFeedback(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profileSaving || !user) return;

    setProfileFeedback(null);
    setAvatarValidationError(null);

    if (!profileName.trim()) {
      setProfileFeedback({ type: 'error', text: 'Display name cannot be empty.' });
      return;
    }

    setProfileSaving(true);
    try {
      let nextAvatarUrl: string | undefined;

      if (stagedAvatarFile) {
        setAvatarUploadProgress(0);
        const uploadRes = await uploadAvatarPhoto(stagedAvatarFile, (pct) => {
          setAvatarUploadProgress(pct);
        });
        if (!uploadRes.success || uploadRes.url === undefined) {
          setAvatarUploadProgress(null);
          setProfileFeedback({
            type: 'error',
            text: uploadRes.message || 'Could not upload profile photo.',
          });
          return;
        }
        nextAvatarUrl = uploadRes.url;
      } else if (avatarRemoved) {
        nextAvatarUrl = '';
      }

      const res = await updateProfile({
        name: profileName,
        ...(isPrivilegedRole(user.role) ? {} : { role: profileRole }),
        institution: profileInstitution,
        department: profileDepartment,
        ...(nextAvatarUrl !== undefined ? { avatar: nextAvatarUrl } : {}),
      });

      if (res.success) {
        clearStagedAvatarState();
        setAvatarRemoved(false);
        setProfileFeedback({
          type: 'success',
          text:
            stagedAvatarFile
              ? 'Profile photo and account details updated.'
              : avatarRemoved
              ? 'Profile photo removed and account details updated.'
              : res.message || 'Profile updated successfully.',
        });
        setEditingProfile(false);
      } else {
        setAvatarUploadProgress(null);
        setProfileFeedback({ type: 'error', text: res.message || 'Could not update profile.' });
      }
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || googleLoading) return;
    setErrorMessage('');
    setNoAccountFound(false);
    setSuccessFeedback('');
    setVerificationNotice(null);
    setLoading(true);

    try {
      const res = await login(signInEmail, signInPassword, rememberMe);
      if (res.success) {
        setSignInPassword('');
        setSuccessFeedback('Signed in successfully. Opening your HeritageX workspace...');
        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess();
          } else {
            onNavigateToTab('explore-map');
          }
        }, 650);
      } else {
        setErrorMessage(res.message || 'Unable to sign in with those credentials.');
        if (res.notFound) {
          setNoAccountFound(true);
        }
      }
    } catch {
      setErrorMessage('A network error occurred while signing in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (loading || googleLoading) return;
    setErrorMessage('');
    setNoAccountFound(false);
    setSuccessFeedback('');
    setVerificationNotice(null);
    setGoogleLoading(true);

    try {
      const res = await loginWithGoogle(rememberMe);
      if (res.success) {
        setSuccessFeedback(res.message || 'Signed in with Google.');
        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess();
          } else {
            onNavigateToTab('explore-map');
          }
        }, 650);
      } else {
        setErrorMessage(res.message || 'Could not sign in with Google.');
      }
    } catch {
      setErrorMessage('Could not connect to Google Sign-In. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || googleLoading) return;
    setErrorMessage('');
    setNoAccountFound(false);
    setSuccessFeedback('');
    setVerificationNotice(null);

    if (!signUpName.trim() || signUpName.trim().length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return;
    }
    if (signUpPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    if (signUpPassword !== signUpPasswordConfirm) {
      setErrorMessage('Passwords do not match. Please re-enter both password fields.');
      return;
    }
    if (!agreedTerms) {
      setErrorMessage('Please accept the Terms of Service and Privacy Policy to create your account.');
      return;
    }

    setLoading(true);
    try {
      const res = await signup({
        name: signUpName,
        email: signUpEmail,
        password: signUpPassword,
        acceptedTerms: agreedTerms,
        role: signUpRole,
        institution: signUpInstitution || undefined,
        rememberMe,
      });

      if (res.success) {
        setSignUpPassword('');
        setSignUpPasswordConfirm('');
        setSuccessFeedback(
          res.message || 'Account created! A verification email has been sent to your inbox.'
        );
        if (res.verificationEmailSent) {
          setVerificationNotice({
            type: 'info',
            text: `We sent a verification link to ${signUpEmail.trim()}. Verify your email address anytime from your account panel below.`,
          });
        }
      } else {
        setErrorMessage(res.message || 'Could not create your account.');
      }
    } catch {
      setErrorMessage('Could not complete account registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || googleLoading) return;
    setErrorMessage('');
    setSuccessFeedback('');
    setNoAccountFound(false);

    if (!forgotEmail.trim()) {
      setErrorMessage('Please enter your registered email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword(forgotEmail);
      if (res.success) {
        setForgotEmailSent(true);
        setSuccessFeedback(
          res.message ||
            'If an account exists for this email address, a password reset link has been sent to your inbox.'
        );
      } else {
        setErrorMessage(res.message || 'Failed to send password reset email.');
      }
    } catch {
      setErrorMessage('A network error occurred while sending the password reset link.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMessage('');
    setSuccessFeedback('');
    if (!resetOobCode) {
      setErrorMessage('Missing password reset verification code. Request a new link.');
      return;
    }
    if (newResetPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters long.');
      return;
    }
    if (newResetPassword !== newResetPasswordConfirm) {
      setErrorMessage('New passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await confirmNewPassword(resetOobCode, newResetPassword);
      if (res.success) {
        setResetCompleted(true);
        setSignInEmail(resetAccountEmail);
        setSuccessFeedback(res.message || 'Password updated. You can now sign in.');
        if (onClearResetCode) onClearResetCode();
      } else {
        setErrorMessage(res.message || 'Failed to update password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setVerificationBusy(true);
    setVerificationNotice(null);
    try {
      const res = await resendVerificationEmail();
      setVerificationNotice({
        type: res.success ? 'success' : 'error',
        text: res.message || (res.success ? 'Verification email sent.' : 'Could not send email.'),
      });
    } finally {
      setVerificationBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    setVerificationBusy(true);
    setVerificationNotice(null);
    try {
      const res = await refreshEmailVerification();
      setVerificationNotice({
        type: res.verified ? 'success' : res.success ? 'info' : 'error',
        text: res.message || 'Verification status checked.',
      });
    } finally {
      setVerificationBusy(false);
    }
  };

  const handleSignOutAction = async (switchAccount = false) => {
    await logout();
    setEditingProfile(false);
    setProfileFeedback(null);
    setVerificationNotice(null);
    setSignInPassword('');
    setSignUpPassword('');
    setSignUpPasswordConfirm('');
    setErrorMessage('');
    setNoAccountFound(false);
    setMode('signin');
    setSuccessFeedback(
      switchAccount
        ? 'Signed out. Sign in with a different email or choose another Google account.'
        : 'You have been signed out cleanly on this device.'
    );
  };

  const switchMode = (nextMode: 'signin' | 'signup' | 'forgot') => {
    setMode(nextMode);
    setErrorMessage('');
    setSuccessFeedback('');
    setNoAccountFound(false);
  };

  return (
    <div className="w-full min-h-[calc(100vh-100px)] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[#fff8f3] dark:bg-[#120f0d] transition-colors duration-200">
      <div className="max-w-6xl mx-auto">
        {/* Navigation Breadcrumb / Return Link */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#dec0b7]/40 dark:border-[#43352f]/40">
          <button
            onClick={() => onNavigateToTab('explore-map')}
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#8b4c00] dark:text-[#ffb778] hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Return to National Map &amp; Living Traditions</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 text-[12px] font-medium text-[#8a726a] dark:text-[#a8978e]">
            <ShieldCheck className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
            <span>HeritageX Account &amp; Identity Portal</span>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Brand Overview & Dynamic Pass Card (Neutral Guest Preview when Signed Out) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <img
                  alt="HeritageX"
                  className="h-10 sm:h-12 w-auto object-contain"
                  src={HERITAGE_LOGO}
                />
              </div>
              <h1 className="font-serif text-[28px] sm:text-[32px] font-bold text-[#1d1b18] dark:text-[#f6efe9] tracking-tight leading-tight mt-2">
                {isAuthenticated && user ? 'Your HeritageX Account' : 'HeritageX Account Portal'}
              </h1>
              <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                Sign in or create an individual HeritageX account with Google or your email address to save trips, GI craft wishlists, demo orders, and quiz scores across sessions.
              </p>

              <div className="mt-1 p-2.5 rounded-xl bg-[#f5ede7] dark:bg-[#1f1714] border border-[#dec0b7]/50 dark:border-[#43352f]/60 flex items-center justify-between">
                <span className="text-[11px] font-serif italic text-[#8b4c00] dark:text-[#ffb778]">
                  &ldquo;सत्यमेव जयते नानृतम् • यतो धर्मस्ततो जयः&rdquo;
                </span>
                <span className="text-[10px] text-[#8a726a] dark:text-[#beada4] uppercase tracking-wider font-semibold">
                  Mundaka Up.
                </span>
              </div>
            </div>

            {/* Pass Card: Authenticated User OR Clean Neutral Guest Preview */}
            {authState === 'loading' ? (
              <div className="rounded-2xl bg-[#241812] text-white p-6 border border-[#dec0b7]/30 flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-amber-300 shrink-0" />
                <div className="flex flex-col">
                  <span className="font-serif text-[15px] font-bold text-amber-50">
                    Checking session state...
                  </span>
                  <span className="text-[11px] text-stone-300">
                    Verifying active credentials for this browser.
                  </span>
                </div>
              </div>
            ) : isAuthenticated && user ? (
              <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-[#2a1b14] via-[#1d130e] to-[#120a06] text-white p-5 shadow-xl border border-[#dec0b7]/40 dark:border-[#523d34]">
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-300">
                      <Landmark className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase tracking-widest text-amber-200/90 font-bold">
                        HeritageX Registry
                      </span>
                      <span className="text-[11px] font-serif font-bold text-amber-100">
                        Digital Heritage Passport
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {user.registryNumber}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    {resolvedUserAvatar ? (
                      <img
                        alt={resolvedUserName}
                        src={resolvedUserAvatar}
                        className="w-16 h-16 rounded-xl object-cover border-2 border-amber-400/40 shadow-md"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-[#9f3c16] text-amber-50 font-serif text-[20px] font-bold flex items-center justify-center border-2 border-amber-400/40 shadow-md">
                        {getInitials(resolvedUserName)}
                      </div>
                    )}
                    {emailVerified && (
                      <div
                        className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs"
                        title="Email Verified"
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col min-w-0">
                    <h3 className="font-serif text-[16px] font-bold text-amber-50 truncate">
                      {resolvedUserName}
                    </h3>
                    <p className="text-[11px] text-amber-300/90 font-semibold truncate">
                      {user.role}
                    </p>
                    <p className="text-[10px] text-stone-300/80 truncate mt-0.5">
                      {resolvedUserEmail}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[9px] text-stone-400 font-mono flex-wrap">
                      <span>ID: {user.scholarId}</span>
                      <span>•</span>
                      {emailVerified ? (
                        <span className="text-emerald-400 flex items-center gap-0.5 font-sans font-semibold">
                          <BadgeCheck className="w-3 h-3" /> Verified
                        </span>
                      ) : (
                        <span className="text-amber-300 flex items-center gap-0.5 font-sans font-semibold">
                          Pending Verification
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-amber-500/20 grid grid-cols-3 gap-2 text-center text-[10px]">
                  <div className="bg-black/25 rounded-lg py-1.5 px-1">
                    <span className="text-stone-400 block text-[9px]">Monuments</span>
                    <span className="font-bold text-amber-200">{user.savedMonumentsCount} Saved</span>
                  </div>
                  <div className="bg-black/25 rounded-lg py-1.5 px-1">
                    <span className="text-stone-400 block text-[9px]">Provider</span>
                    <span className="font-bold text-amber-200">
                      {user.authProvider === 'google.com' ? 'Google' : 'Email'}
                    </span>
                  </div>
                  <div className="bg-black/25 rounded-lg py-1.5 px-1">
                    <span className="text-stone-400 block text-[9px]">Status</span>
                    <span className="font-bold text-amber-300 truncate block">{user.accountStatus}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-[#2a1b14] via-[#1d130e] to-[#120a06] text-white p-5 shadow-xl border border-[#dec0b7]/40 dark:border-[#523d34]">
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-300">
                      <Landmark className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase tracking-widest text-amber-200/90 font-bold">
                        HeritageX Registry
                      </span>
                      <span className="text-[11px] font-serif font-bold text-amber-100">
                        Account Pass Preview
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-stone-700/60 text-stone-200 border border-stone-500/40">
                    GUEST
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-stone-800/90 text-amber-200/90 font-serif text-[20px] font-bold flex items-center justify-center border border-amber-400/30 shrink-0">
                    HX
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="font-serif text-[16px] font-bold text-amber-50">
                      Not Signed In
                    </h3>
                    <p className="text-[11px] text-amber-200/80 font-medium">
                      New device or signed-out session
                    </p>
                    <p className="text-[11px] text-stone-300/85 mt-1 leading-snug">
                      Sign in or create an account to activate your personal HeritageX pass and cloud sync.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Account Benefits List */}
            <div className="p-4 rounded-2xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f]/60 flex flex-col gap-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b4c00] dark:text-[#ffb778] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Account Benefits
              </span>
              <ul className="flex flex-col gap-2.5 text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0 mt-0.5" />
                  <span><strong>Private Cloud Sync:</strong> Keep your saved trips, wishlist, cart, and quiz history scoped strictly to your own account.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0 mt-0.5" />
                  <span><strong>Google or Email Access:</strong> Register in one step with Google or create a password-protected email account.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0 mt-0.5" />
                  <span><strong>Device Isolation:</strong> Opening HeritageX on another browser or device always starts signed out until you choose to sign in.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Auth Session Checking / Authenticated Profile / Auth Gateway */}
          <div className="lg:col-span-7">
            {authState === 'loading' ? (
              <div className="bg-[#fff8f3] dark:bg-[#181210] rounded-2xl border border-[#dec0b7]/60 dark:border-[#43352f]/70 shadow-lg p-8 sm:p-12 flex flex-col items-center justify-center text-center gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-[#9f3c16] dark:text-[#ff8b66]" />
                <div>
                  <h2 className="font-serif text-[20px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                    Checking Authentication Session
                  </h2>
                  <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] mt-1">
                    Confirming your sign-in state before loading account details...
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Authenticated Account Overview */}
                {isAuthenticated && user && (
                  <div className="mb-6 p-5 sm:p-6 rounded-2xl bg-[#f9f2ed] dark:bg-[#1b1513] border border-[#dec0b7]/70 dark:border-[#43352f] shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dec0b7]/40 dark:border-[#43352f]/40">
                      <div className="flex items-center gap-3 min-w-0">
                        {resolvedUserAvatar ? (
                          <img
                            alt={resolvedUserName}
                            src={resolvedUserAvatar}
                            className="w-12 h-12 rounded-full object-cover border-2 border-[#9f3c16]/40 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-[#9f3c16] text-white font-serif text-[16px] font-bold flex items-center justify-center shrink-0">
                            {getInitials(resolvedUserName)}
                          </div>
                        )}
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                                emailVerified
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                              }`}
                            >
                              {emailVerified ? 'Verified Account' : 'Email Verification Pending'}
                            </span>
                            <span className="text-[10px] font-medium text-[#8a726a] dark:text-[#beada4]">
                              {user.authProvider === 'google.com' ? 'Google Sign-In' : 'Email & Password'}
                            </span>
                          </div>
                          <h2 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate mt-0.5">
                            {resolvedUserName}
                          </h2>
                          <span className="text-[12px] font-semibold text-[#9f3c16] dark:text-[#ff8b66] truncate">
                            {user.role}
                          </span>
                          <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be] truncate">
                            {resolvedUserEmail} • {user.institution}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => void handleSignOutAction(true)}
                          className="px-3 py-1.5 rounded-lg border border-[#dec0b7] dark:border-[#43352f] text-[12px] font-semibold text-[#57423b] dark:text-[#d6c6be] hover:text-[#9f3c16] dark:hover:text-[#ff8b66] hover:bg-white dark:hover:bg-[#251c18] transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Switch Account</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleSignOutAction(false)}
                          className="px-3 py-1.5 rounded-lg bg-[#2a1b14] dark:bg-[#2f231d] text-white text-[12px] font-semibold hover:bg-[#9f3c16] transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>

                    {/* Email Verification Banner (shown only for unverified email/password accounts) */}
                    {!isGoogleUser && !emailVerified && (
                      <div className="mt-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-800/60 flex flex-col gap-2.5">
                        <div className="flex items-start gap-2.5 text-[12px] text-amber-950 dark:text-amber-200">
                          <Mail className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <strong className="block">Verify your email address</strong>
                            <span className="text-amber-900/90 dark:text-amber-200/85">
                              We sent a verification link to <strong>{user.email}</strong>. Click the link in your inbox, then refresh your status here.
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={verificationBusy}
                            onClick={() => void handleResendVerification()}
                            className="px-3 py-1.5 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <Send className="w-3 h-3" />
                            <span>Resend Verification Email</span>
                          </button>
                          <button
                            type="button"
                            disabled={verificationBusy}
                            onClick={() => void handleRefreshVerification()}
                            className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#231b17] border border-[#dec0b7] dark:border-[#43352f] text-[#1d1b18] dark:text-[#f6efe9] text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3 h-3 ${verificationBusy ? 'animate-spin' : ''}`} />
                            <span>Refresh Status</span>
                          </button>
                        </div>
                        {verificationNotice && (
                          <p
                            className={`text-[11px] font-medium ${
                              verificationNotice.type === 'error'
                                ? 'text-red-700 dark:text-red-300'
                                : verificationNotice.type === 'success'
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-amber-900 dark:text-amber-200'
                            }`}
                          >
                            {verificationNotice.text}
                          </p>
                        )}
                      </div>
                    )}

                    {authError && (
                      <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-200 text-[12px] flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 shrink-0 text-red-600" />
                        <span>{authError}</span>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigateToTab('explore-map')}
                        className="px-4 py-2 rounded-xl bg-[#9f3c16] text-white text-[13px] font-bold hover:bg-[#bf542c] transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
                      >
                        <span>Explore Heritage Map</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={openProfileEditor}
                        className="px-3.5 py-2 rounded-xl bg-[#fff8f3] dark:bg-[#251c18] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-semibold border border-[#dec0b7]/60 dark:border-[#43352f] hover:border-[#9f3c16] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#9f3c16] dark:text-[#ff8b66]" />
                        <span>Edit Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateToTab('shop-marketplace')}
                        className="px-3.5 py-2 rounded-xl bg-[#fff8f3] dark:bg-[#251c18] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-semibold border border-[#dec0b7]/60 dark:border-[#43352f] hover:border-[#9f3c16] transition-colors cursor-pointer"
                      >
                        Artisan Marketplace
                      </button>
                    </div>

                    {profileFeedback && (
                      <div
                        className={`mt-4 p-3 rounded-xl border text-[12px] flex items-center gap-2 ${
                          profileFeedback.type === 'success'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-200'
                            : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-200'
                        }`}
                      >
                        {profileFeedback.type === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 shrink-0 text-red-600" />
                        )}
                        <span>{profileFeedback.text}</span>
                      </div>
                    )}

                    {/* Inline Edit Profile Form */}
                    {editingProfile && (
                      <form
                        onSubmit={handleSaveProfile}
                        className="mt-4 pt-4 border-t border-[#dec0b7]/50 dark:border-[#43352f]/60 flex flex-col gap-4"
                      >
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <h3 className="font-serif text-[16px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                            Edit Profile
                          </h3>
                          <span className="text-[11px] text-[#8a726a] dark:text-[#beada4]">
                            Synced privately to Cloud Firestore
                          </span>
                        </div>

                        {/* Locked Account Email Notice */}
                        <div className="p-2.5 rounded-lg bg-[#f3ede7] dark:bg-[#231b17] border border-[#dec0b7]/40 dark:border-[#43352f]/60 text-[11px]">
                          <span className="block text-[9px] uppercase font-bold text-[#8a726a] dark:text-[#beada4]">
                            Account Email (Locked)
                          </span>
                          <span className="font-medium text-[#1d1b18] dark:text-[#f6efe9] truncate block">
                            {resolvedUserEmail}
                          </span>
                        </div>

                        {/* Profile Photo Uploader */}
                        <div className="p-3.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/60 dark:border-[#43352f]/80 flex flex-col gap-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                              Profile Photo
                            </span>
                            <span className="text-[10px] text-[#8a726a] dark:text-[#beada4]">
                              JPG, JPEG, PNG or WEBP • Max 5 MB
                            </span>
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                            <div className="relative shrink-0 self-start sm:self-auto">
                              {stagedPreviewUrl ? (
                                <img
                                  alt="Selected profile preview"
                                  src={stagedPreviewUrl}
                                  className="w-18 h-18 rounded-xl object-cover border-2 border-[#9f3c16] shadow-xs"
                                />
                              ) : !avatarRemoved && profileAvatar ? (
                                <img
                                  alt={profileName || resolvedUserName}
                                  src={profileAvatar}
                                  className="w-18 h-18 rounded-xl object-cover border border-[#dec0b7] dark:border-[#43352f] shadow-xs"
                                />
                              ) : (
                                <div className="w-18 h-18 rounded-xl bg-[#9f3c16] text-amber-50 font-serif text-[22px] font-bold flex items-center justify-center border border-[#dec0b7] dark:border-[#43352f] shadow-xs">
                                  {getInitials(profileName || resolvedUserName)}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-col gap-2 min-w-0 flex-1">
                              <input
                                ref={avatarInputRef}
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                onChange={handleAvatarFileChange}
                                disabled={profileSaving}
                                className="hidden"
                                aria-label="Upload Profile Photo"
                              />

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  disabled={profileSaving}
                                  onClick={() => avatarInputRef.current?.click()}
                                  className="px-3 py-1.5 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[12px] font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                  {stagedPreviewUrl || (!avatarRemoved && profileAvatar) ? (
                                    <>
                                      <Camera className="w-3.5 h-3.5" />
                                      <span>Change Photo</span>
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="w-3.5 h-3.5" />
                                      <span>Upload Profile Photo</span>
                                    </>
                                  )}
                                </button>

                                {(stagedPreviewUrl || (!avatarRemoved && profileAvatar)) && (
                                  <button
                                    type="button"
                                    disabled={profileSaving}
                                    onClick={handleRemoveAvatarPhoto}
                                    className="px-3 py-1.5 rounded-lg border border-[#dec0b7] dark:border-[#43352f] text-[12px] font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Remove Photo</span>
                                  </button>
                                )}
                              </div>

                              <p className="text-[11px] text-[#57423b] dark:text-[#beada4]">
                                {stagedPreviewUrl
                                  ? `Ready to upload (${stagedAvatarFile?.name}). Click Save Changes to apply.`
                                  : avatarRemoved
                                  ? 'Photo marked for removal. Your HeritageX monogram avatar will be shown after saving.'
                                  : profileAvatar
                                  ? 'Your current profile photo appears across the navigation bar and Heritage Passport.'
                                  : 'No custom photo set — using your HeritageX monogram initials.'}
                              </p>
                            </div>
                          </div>

                          {avatarValidationError && (
                            <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-200 text-[11px] flex items-start gap-2">
                              <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                              <span>{avatarValidationError}</span>
                            </div>
                          )}

                          {profileSaving && stagedAvatarFile && avatarUploadProgress !== null && (
                            <div className="flex flex-col gap-1 pt-1">
                              <div className="flex items-center justify-between text-[11px] font-semibold text-[#57423b] dark:text-[#d6c6be]">
                                <span>Uploading profile photo...</span>
                                <span>{avatarUploadProgress}%</span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-[#e8ddd5] dark:bg-[#2c211c] overflow-hidden">
                                <div
                                  className="h-full bg-[#9f3c16] transition-all duration-150"
                                  style={{ width: `${avatarUploadProgress}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1">
                              Full Name *
                            </label>
                            <input
                              type="text"
                              required
                              disabled={profileSaving}
                              value={profileName}
                              onChange={(e) => setProfileName(e.target.value)}
                              placeholder="Your full name"
                              className="w-full px-3 py-2 rounded-lg bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 disabled:opacity-60"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="edit-profile-role"
                              className="block text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1"
                            >
                              Heritage Role *
                            </label>
                            {isPrivilegedRole(user.role) ? (
                              <div className="px-3 py-2 rounded-lg bg-[#f3ede7] dark:bg-[#231b17] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f]">
                                {user.role} (System Assigned)
                              </div>
                            ) : (
                              <select
                                id="edit-profile-role"
                                disabled={profileSaving}
                                value={profileRole}
                                onChange={(e) => setProfileRole(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 cursor-pointer disabled:opacity-60"
                              >
                                {USER_SELECTABLE_ROLES.map((roleOption) => (
                                  <option key={roleOption.value} value={roleOption.value}>
                                    {roleOption.label}
                                  </option>
                                ))}
                              </select>
                            )}
                            <p className="text-[10px] text-[#8a726a] dark:text-[#beada4] mt-1 leading-snug">
                              {getRoleDescription(profileRole)}
                            </p>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1">
                              Institution / Organization
                            </label>
                            <input
                              type="text"
                              disabled={profileSaving}
                              value={profileInstitution}
                              onChange={(e) => setProfileInstitution(e.target.value)}
                              placeholder="e.g. Deccan College"
                              className="w-full px-3 py-2 rounded-lg bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 disabled:opacity-60"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1">
                              Department / Cell
                            </label>
                            <input
                              type="text"
                              disabled={profileSaving}
                              value={profileDepartment}
                              onChange={(e) => setProfileDepartment(e.target.value)}
                              placeholder="e.g. Rock-Cut Architecture"
                              className="w-full px-3 py-2 rounded-lg bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 disabled:opacity-60"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 pt-1">
                          <button
                            type="submit"
                            disabled={profileSaving}
                            className="px-4 py-2 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[12px] font-bold transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                          >
                            {profileSaving && <RotateCcw className="w-3.5 h-3.5 animate-spin" />}
                            <span>
                              {profileSaving
                                ? stagedAvatarFile
                                  ? 'Uploading & Saving...'
                                  : 'Saving...'
                                : 'Save Changes'}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={profileSaving}
                            onClick={() => {
                              clearStagedAvatarState();
                              setAvatarRemoved(false);
                              setEditingProfile(false);
                              setProfileFeedback(null);
                            }}
                            className="px-4 py-2 rounded-lg border border-[#dec0b7] dark:border-[#43352f] text-[12px] font-semibold text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#251c18] cursor-pointer disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {/* Interactive Authentication Gateway Card */}
                {(!isAuthenticated || mode === 'forgot' || mode === 'reset-confirm') && (
                  <div className="bg-[#fff8f3] dark:bg-[#181210] rounded-2xl border border-[#dec0b7]/60 dark:border-[#43352f]/70 shadow-lg p-6 sm:p-8">
                    {/* Gateway Header & Mode Switcher */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-[#dec0b7]/40 dark:border-[#43352f]/40">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b4c00] dark:text-[#ffb778]">
                          {mode === 'signup' ? 'New Account Registration' : 'Account Access'}
                        </span>
                        <h2 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                          {mode === 'signin' && 'Sign In to HeritageX'}
                          {mode === 'signup' && 'Create a New Account'}
                          {mode === 'forgot' && 'Reset Your Password'}
                          {mode === 'reset-confirm' && 'Set a New Password'}
                        </h2>
                      </div>

                      {(mode === 'signin' || mode === 'signup') && (
                        <div className="flex items-center gap-1 p-1 bg-[#f1e8e2] dark:bg-[#231b17] rounded-xl border border-[#dec0b7]/50 dark:border-[#43352f]/60 self-start sm:self-auto">
                          <button
                            type="button"
                            onClick={() => switchMode('signin')}
                            className={`px-3.5 py-1.5 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
                              mode === 'signin'
                                ? 'bg-[#fff8f3] dark:bg-[#34241d] text-[#1d1b18] dark:text-white shadow-xs'
                                : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f6efe9]'
                            }`}
                          >
                            Sign In
                          </button>
                          <button
                            type="button"
                            onClick={() => switchMode('signup')}
                            className={`px-3.5 py-1.5 rounded-lg text-[12px] font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                              mode === 'signup'
                                ? 'bg-[#fff8f3] dark:bg-[#34241d] text-[#1d1b18] dark:text-white shadow-xs'
                                : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f6efe9]'
                            }`}
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Create Account</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Feedback alerts */}
                    <AnimatePresence>
                      {errorMessage && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300 text-[12px] flex flex-col gap-2"
                        >
                          <div className="flex items-start gap-2">
                            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                            <span className="font-medium leading-relaxed">{errorMessage}</span>
                          </div>

                          {noAccountFound && (
                            <div className="pt-2 mt-0.5 border-t border-red-200/80 dark:border-red-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <span className="text-[11px] text-red-700 dark:text-red-300">
                                New to HeritageX? Create an account with this email address.
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setSignUpEmail(signInEmail);
                                  switchMode('signup');
                                }}
                                className="px-3 py-1 rounded-lg bg-[#9f3c16] text-white text-[11px] font-bold hover:bg-[#bf542c] transition-colors cursor-pointer self-start sm:self-auto flex items-center gap-1 shadow-xs"
                              >
                                <span>Create Account</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}

                      {successFeedback && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mb-5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-[12px] flex items-center gap-2"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{successFeedback}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Google Sign-In / Quick Registration Button for Sign In & Sign Up */}
                    {(mode === 'signin' || mode === 'signup') && (
                      <div className="mb-5">
                        <button
                          type="button"
                          onClick={() => void handleGoogleAuth()}
                          disabled={loading || googleLoading}
                          className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-[#231b17] hover:bg-[#f9f2ed] dark:hover:bg-[#2c211c] text-[#1d1b18] dark:text-[#f6efe9] border border-[#dec0b7] dark:border-[#43352f] text-[13px] font-bold transition-all shadow-xs flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
                        >
                          {googleLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-[#9f3c16]" />
                              <span>Connecting to Google...</span>
                            </>
                          ) : (
                            <>
                              <GoogleMark className="w-4 h-4 shrink-0" />
                              <span>
                                {mode === 'signup' ? 'Sign Up with Google' : 'Continue with Google'}
                              </span>
                            </>
                          )}
                        </button>

                        <div className="relative flex items-center my-4">
                          <div className="grow border-t border-[#dec0b7]/50 dark:border-[#43352f]/60" />
                          <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a726a] dark:text-[#beada4]">
                            {mode === 'signup' ? 'or register with email' : 'or sign in with email'}
                          </span>
                          <div className="grow border-t border-[#dec0b7]/50 dark:border-[#43352f]/60" />
                        </div>
                      </div>
                    )}

                    {/* MODE 1: SIGN IN FORM */}
                    {mode === 'signin' && (
                      <form onSubmit={handleSignInSubmit} className="flex flex-col gap-4">
                        <div>
                          <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                            Email Address
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="email"
                              required
                              autoComplete="email"
                              value={signInEmail}
                              onChange={(e) => setSignInEmail(e.target.value)}
                              placeholder="you@example.com"
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                              Password
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setForgotEmail(signInEmail);
                                switchMode('forgot');
                              }}
                              className="text-[11px] font-semibold text-[#8b4c00] dark:text-[#ffb778] hover:underline cursor-pointer"
                            >
                              Forgot Password?
                            </button>
                          </div>
                          <div className="relative">
                            <Lock className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              required
                              autoComplete="current-password"
                              value={signInPassword}
                              onChange={(e) => setSignInPassword(e.target.value)}
                              placeholder="Enter your password"
                              className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="p-1 text-[#8a726a] hover:text-[#1d1b18] dark:hover:text-[#f6efe9] absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={rememberMe}
                              onChange={(e) => setRememberMe(e.target.checked)}
                              className="rounded border-[#dec0b7] text-[#9f3c16] focus:ring-[#9f3c16] w-4 h-4 cursor-pointer accent-[#9f3c16]"
                            />
                            <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                              Keep me signed in on this browser
                            </span>
                          </label>
                        </div>

                        <button
                          type="submit"
                          disabled={loading || googleLoading}
                          className="mt-1 w-full py-3 rounded-xl bg-[#9f3c16] text-white font-bold text-[14px] hover:bg-[#bf542c] active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {loading ? (
                            <>
                              <RotateCcw className="w-4 h-4 animate-spin" />
                              <span>Signing In...</span>
                            </>
                          ) : (
                            <>
                              <span>Sign In</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>

                        <div className="pt-2 text-center text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                          Don&apos;t have an account?{' '}
                          <button
                            type="button"
                            onClick={() => switchMode('signup')}
                            className="font-bold text-[#9f3c16] dark:text-[#ff8b66] hover:underline cursor-pointer"
                          >
                            Create New Account
                          </button>
                        </div>
                      </form>
                    )}

                    {/* MODE 2: CREATE ACCOUNT FORM */}
                    {mode === 'signup' && (
                      <form onSubmit={handleSignUpSubmit} className="flex flex-col gap-4">
                        <div>
                          <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                            Full Name *
                          </label>
                          <div className="relative">
                            <User className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              required
                              autoComplete="name"
                              value={signUpName}
                              onChange={(e) => setSignUpName(e.target.value)}
                              placeholder="e.g. Ananya Deshmukh"
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                            Email Address *
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="email"
                              required
                              autoComplete="email"
                              value={signUpEmail}
                              onChange={(e) => setSignUpEmail(e.target.value)}
                              placeholder="you@example.com"
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                              Password *
                            </label>
                            <div className="relative">
                              <Lock className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                              <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                minLength={6}
                                autoComplete="new-password"
                                value={signUpPassword}
                                onChange={(e) => setSignUpPassword(e.target.value)}
                                placeholder="Minimum 6 characters"
                                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="p-1 text-[#8a726a] hover:text-[#1d1b18] dark:hover:text-[#f6efe9] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                              >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                              Confirm Password *
                            </label>
                            <div className="relative">
                              <Lock className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                              <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                required
                                minLength={6}
                                autoComplete="new-password"
                                value={signUpPasswordConfirm}
                                onChange={(e) => setSignUpPasswordConfirm(e.target.value)}
                                placeholder="Re-enter password"
                                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="p-1 text-[#8a726a] hover:text-[#1d1b18] dark:hover:text-[#f6efe9] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                              >
                                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Password Strength Indicator & Mismatch Feedback */}
                        {signUpPassword.length > 0 && (
                          <div className="p-3 rounded-xl bg-[#f9f2ed] dark:bg-[#211915] border border-[#dec0b7]/50 dark:border-[#43352f]/60 flex flex-col gap-1.5">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-[#57423b] dark:text-[#d6c6be]">
                                Password Strength
                              </span>
                              <span className={`font-bold ${passwordStrength.textColor}`}>
                                {passwordStrength.label}
                              </span>
                            </div>
                            <div className="grid grid-cols-4 gap-1.5">
                              {[1, 2, 3, 4].map((seg) => (
                                <div
                                  key={seg}
                                  className={`h-1.5 rounded-full transition-colors ${
                                    passwordStrength.score >= seg
                                      ? passwordStrength.barColor
                                      : 'bg-[#dec0b7]/50 dark:bg-[#3a2e28]'
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#57423b] dark:text-[#beada4] pt-0.5">
                              <span>{passwordStrength.checks.minLength ? '✓' : '•'} 6+ chars</span>
                              <span>{passwordStrength.checks.hasMixedCase ? '✓' : '•'} Upper &amp; lowercase</span>
                              <span>{passwordStrength.checks.hasNumber ? '✓' : '•'} Number</span>
                              <span>{passwordStrength.checks.hasSymbol ? '✓' : '•'} Symbol</span>
                            </div>
                          </div>
                        )}

                        {signUpPasswordConfirm.length > 0 && signUpPassword !== signUpPasswordConfirm && (
                          <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                            Passwords do not match yet.
                          </p>
                        )}

                        {/* Heritage Role & Optional Affiliation Fields */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="signup-heritage-role"
                              className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5"
                            >
                              Heritage Role
                            </label>
                            <select
                              id="signup-heritage-role"
                              value={signUpRole}
                              onChange={(e) => setSignUpRole(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[12px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 cursor-pointer"
                            >
                              {USER_SELECTABLE_ROLES.map((roleOption) => (
                                <option key={roleOption.value} value={roleOption.value}>
                                  {roleOption.label}
                                </option>
                              ))}
                            </select>
                            <p className="text-[10px] text-[#8a726a] dark:text-[#beada4] mt-1 leading-snug">
                              {getRoleDescription(signUpRole)} You can change this anytime in Edit Profile.
                            </p>
                          </div>

                          <div>
                            <label
                              htmlFor="signup-institution"
                              className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5"
                            >
                              Institution / City (Optional)
                            </label>
                            <div className="relative">
                              <Building className="w-3.5 h-3.5 text-[#8a726a] dark:text-[#beada4] absolute left-3 top-1/2 -translate-y-1/2" />
                              <input
                                id="signup-institution"
                                type="text"
                                value={signUpInstitution}
                                onChange={(e) => setSignUpInstitution(e.target.value)}
                                placeholder="e.g. Pune / Deccan College"
                                className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[12px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Terms of Service & Privacy Policy Consent Checkbox */}
                        <div className="pt-1 flex flex-col gap-2">
                          <label className="flex items-start gap-2.5 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={agreedTerms}
                              onChange={(e) => setAgreedTerms(e.target.checked)}
                              className="mt-0.5 rounded border-[#dec0b7] text-[#9f3c16] focus:ring-[#9f3c16] w-4 h-4 cursor-pointer accent-[#9f3c16]"
                            />
                            <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be] leading-normal">
                              I agree to the HeritageX{' '}
                              <button
                                type="button"
                                onClick={() => setShowTermsSummary((s) => !s)}
                                className="font-semibold text-[#9f3c16] dark:text-[#ff8b66] underline cursor-pointer"
                              >
                                Terms of Service &amp; Privacy Policy
                              </button>
                              , and pledge to respect protected Indian heritage sites.
                            </span>
                          </label>

                          {showTermsSummary && (
                            <div className="p-3 rounded-xl bg-[#f5ede7] dark:bg-[#221a16] border border-[#dec0b7]/50 dark:border-[#43352f] text-[11px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                              Your account profile, wishlist, cart, saved trips, and quiz history are stored privately under your personal HeritageX account. HeritageX never sells your data, and you can sign out on any device at any time.
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={loading || googleLoading}
                          className="mt-1 w-full py-3 rounded-xl bg-[#9f3c16] text-white font-bold text-[14px] hover:bg-[#bf542c] active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {loading ? (
                            <>
                              <RotateCcw className="w-4 h-4 animate-spin" />
                              <span>Creating Account...</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-4 h-4" />
                              <span>Create Account</span>
                            </>
                          )}
                        </button>

                        <div className="pt-2 text-center text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                          Already have an account?{' '}
                          <button
                            type="button"
                            onClick={() => switchMode('signin')}
                            className="font-bold text-[#9f3c16] dark:text-[#ff8b66] hover:underline cursor-pointer"
                          >
                            Sign In
                          </button>
                        </div>
                      </form>
                    )}

                    {/* MODE 3: FORGOT PASSWORD */}
                    {mode === 'forgot' && (
                      <form onSubmit={handleForgotSubmit} className="flex flex-col gap-4">
                        <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                          Enter the email address registered with your HeritageX account. We will send you a secure password reset link.
                        </p>

                        <div>
                          <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                            Email Address
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="email"
                              required
                              value={forgotEmail}
                              onChange={(e) => {
                                setForgotEmail(e.target.value);
                                setForgotEmailSent(false);
                              }}
                              placeholder="you@example.com"
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]"
                            />
                          </div>
                        </div>

                        {forgotEmailSent && (
                          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-[12px] text-emerald-900 dark:text-emerald-200 leading-relaxed">
                            <strong>Check your inbox (and spam folder).</strong> Follow the link to choose a new password, then return here to sign in.
                          </div>
                        )}

                        <div className="flex items-center gap-3 pt-2">
                          <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-2.5 rounded-xl bg-[#9f3c16] text-white font-bold text-[13px] hover:bg-[#bf542c] transition-colors shadow-xs cursor-pointer text-center disabled:opacity-50"
                          >
                            {loading
                              ? 'Sending Reset Link...'
                              : forgotEmailSent
                              ? 'Resend Password Reset Link'
                              : 'Send Password Reset Link'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              switchMode('signin');
                              setForgotEmailSent(false);
                            }}
                            className="px-4 py-2.5 rounded-xl border border-[#dec0b7] dark:border-[#43352f] text-[13px] font-semibold text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#231b17] transition-colors cursor-pointer"
                          >
                            Back to Sign In
                          </button>
                        </div>
                      </form>
                    )}

                    {/* MODE 4: CONFIRM PASSWORD RESET (?mode=resetPassword&oobCode=...) */}
                    {mode === 'reset-confirm' && (
                      <div className="flex flex-col gap-4">
                        {resetVerifying ? (
                          <div className="py-8 flex flex-col items-center gap-3 text-center">
                            <RotateCcw className="w-6 h-6 animate-spin text-[#9f3c16] dark:text-[#ff8b66]" />
                            <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be]">
                              Verifying your password reset link...
                            </p>
                          </div>
                        ) : resetCompleted ? (
                          <div className="flex flex-col gap-4">
                            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-[13px] text-emerald-900 dark:text-emerald-200 leading-relaxed">
                              <strong>Password updated successfully.</strong> Sign in below using your new password.
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                switchMode('signin');
                                setNewResetPassword('');
                                setNewResetPasswordConfirm('');
                              }}
                              className="w-full py-2.5 rounded-xl bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[13px] font-bold cursor-pointer"
                            >
                              Proceed to Sign In
                            </button>
                          </div>
                        ) : !resetCodeValid ? (
                          <div className="flex flex-col gap-4">
                            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-[13px] text-red-900 dark:text-red-200 leading-relaxed">
                              <strong>Reset link unavailable:</strong> {resetCodeError}
                            </div>
                            <div className="flex flex-wrap gap-2.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (onClearResetCode) onClearResetCode();
                                  switchMode('forgot');
                                }}
                                className="px-4 py-2.5 rounded-xl bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[13px] font-bold cursor-pointer"
                              >
                                Request New Reset Link
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (onClearResetCode) onClearResetCode();
                                  switchMode('signin');
                                }}
                                className="px-4 py-2.5 rounded-xl border border-[#dec0b7] dark:border-[#43352f] text-[13px] font-semibold text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#231b17] cursor-pointer"
                              >
                                Back to Sign In
                              </button>
                            </div>
                          </div>
                        ) : (
                          <form onSubmit={handleConfirmResetSubmit} className="flex flex-col gap-4">
                            <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                              Choose a new password for{' '}
                              <strong className="text-[#1d1b18] dark:text-[#f6efe9]">
                                {resetAccountEmail || 'your HeritageX account'}
                              </strong>
                              .
                            </p>

                            <div>
                              <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                                New Password
                              </label>
                              <div className="relative">
                                <Lock className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                  type={showPassword ? 'text' : 'password'}
                                  required
                                  minLength={6}
                                  value={newResetPassword}
                                  onChange={(e) => setNewResetPassword(e.target.value)}
                                  placeholder="Minimum 6 characters"
                                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="p-1 text-[#8a726a] hover:text-[#1d1b18] dark:hover:text-[#f6efe9] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                                >
                                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                                Confirm New Password
                              </label>
                              <div className="relative">
                                <Lock className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                  type={showConfirmPassword ? 'text' : 'password'}
                                  required
                                  minLength={6}
                                  value={newResetPasswordConfirm}
                                  onChange={(e) => setNewResetPasswordConfirm(e.target.value)}
                                  placeholder="Re-enter new password"
                                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                  className="p-1 text-[#8a726a] hover:text-[#1d1b18] dark:hover:text-[#f6efe9] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                                >
                                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                              <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 py-2.5 rounded-xl bg-[#9f3c16] hover:bg-[#bf542c] text-white font-bold text-[13px] transition-colors cursor-pointer disabled:opacity-50"
                              >
                                {loading ? 'Updating Password...' : 'Save New Password'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (onClearResetCode) onClearResetCode();
                                  switchMode('signin');
                                }}
                                className="px-4 py-2.5 rounded-xl border border-[#dec0b7] dark:border-[#43352f] text-[13px] font-semibold text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#231b17] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    )}

                    {/* Bottom Trust Notice */}
                    <div className="mt-8 pt-5 border-t border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8a726a] dark:text-[#a8978e]">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
                        <span>Per-device session isolation &amp; private account data ownership</span>
                      </div>
                      <span>HeritageX Digital Archive</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
