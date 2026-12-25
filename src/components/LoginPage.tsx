import React, { useState, useEffect } from 'react';
import { useAuth, DEMO_USERS } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { HERITAGE_LOGO } from '../data/heritageData.ts';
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
  KeyRound, 
  RotateCcw,
  BadgeCheck,
  ShieldAlert,
  LogOut,
  Pencil
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginPageProps {
  onNavigateToTab: (tabId: string) => void;
  onLoginSuccess?: () => void;
  resetOobCode?: string | null;
  onClearResetCode?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateToTab,
  onLoginSuccess,
  resetOobCode,
  onClearResetCode,
}) => {
  const {
    user,
    isAuthenticated,
    login,
    loginWithDemo,
    resetPassword,
    verifyResetCode,
    confirmNewPassword,
    signup,
    logout,
    updateProfile,
  } = useAuth();
  useLanguage();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot' | 'reset-confirm'>(
    resetOobCode ? 'reset-confirm' : 'signin'
  );
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [noAccountFound, setNoAccountFound] = useState(false);
  const [successFeedback, setSuccessFeedback] = useState('');

  // Sign In Form State (no hardcoded prefilled password)
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Sign Up Form State
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpRole, setSignUpRole] = useState('Archaeologist & Epigraphist');
  const [signUpInstitution, setSignUpInstitution] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpPasswordConfirm, setSignUpPasswordConfirm] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);

  // Forgot Password State (Firebase sendPasswordResetEmail)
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

  // Inline Edit Scholar Profile State
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileInstitution, setProfileInstitution] = useState('');
  const [profileDepartment, setProfileDepartment] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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

  const openProfileEditor = () => {
    if (!user) return;
    setProfileName(user.name || '');
    setProfileInstitution(user.institution || '');
    setProfileDepartment(user.department || '');
    setProfileAvatar(user.avatar || '');
    setProfileFeedback(null);
    setEditingProfile(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);
    if (!profileName.trim()) {
      setProfileFeedback({ type: 'error', text: 'Display name cannot be empty.' });
      return;
    }
    setProfileSaving(true);
    try {
      const res = await updateProfile({
        name: profileName,
        institution: profileInstitution,
        department: profileDepartment,
        avatar: profileAvatar,
      });
      if (res.success) {
        setProfileFeedback({ type: 'success', text: res.message || 'Profile updated successfully.' });
        setEditingProfile(false);
      } else {
        setProfileFeedback({ type: 'error', text: res.message || 'Could not update profile.' });
      }
    } finally {
      setProfileSaving(false);
    }
  };

  const handleConfirmResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessFeedback('');
    if (!resetOobCode) {
      setErrorMessage('Missing password reset verification code. Request a new link.');
      return;
    }
    if (newResetPassword.length < 6) {
      setErrorMessage('New passcode must be at least 6 characters long.');
      return;
    }
    if (newResetPassword !== newResetPasswordConfirm) {
      setErrorMessage('New passcodes do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await confirmNewPassword(resetOobCode, newResetPassword);
      if (res.success) {
        setResetCompleted(true);
        setSignInEmail(resetAccountEmail);
        setSuccessFeedback(res.message || 'Passcode updated. Please sign in with your new passcode.');
        if (onClearResetCode) onClearResetCode();
      } else {
        setErrorMessage(res.message || 'Failed to update passcode.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Active preview user for ID card (defaults to current user or first demo user)
  const displayUser = user || DEMO_USERS[0];

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setNoAccountFound(false);
    setSuccessFeedback('');
    setLoading(true);

    try {
      const res = await login(signInEmail, signInPassword);
      if (res.success) {
        setSuccessFeedback('Archival credentials verified via Cloud Database. Entering sovereign portal...');
        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess();
          } else {
            onNavigateToTab('explore-map');
          }
        }, 800);
      } else {
        setErrorMessage(res.message || 'Unable to authenticate archival identity.');
        if (res.notFound) {
          setNoAccountFound(true);
        }
      }
    } catch {
      setErrorMessage('A network verification error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signUpPassword !== signUpPasswordConfirm) {
      setErrorMessage('Security passcodes do not match. Please ensure both passwords match.');
      return;
    }
    if (signUpPassword.length < 6) {
      setErrorMessage('Security passcode must be at least 6 characters long.');
      return;
    }
    if (!agreedTerms) {
      setErrorMessage('Please accept the Antiquities & Art Treasures Standards to proceed.');
      return;
    }
    setErrorMessage('');
    setNoAccountFound(false);
    setSuccessFeedback('');
    setLoading(true);

    try {
      const res = await signup({
        name: signUpName,
        email: signUpEmail,
        role: signUpRole,
        institution: signUpInstitution,
        password: signUpPassword,
      });

      if (res.success) {
        setSuccessFeedback('Scholar Citizen passport successfully created & stored in Firestore Database! Redirecting...');
        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess();
          } else {
            onNavigateToTab('explore-map');
          }
        }, 900);
      } else {
        setErrorMessage(res.message || 'Registration failed.');
      }
    } catch {
      setErrorMessage('Could not save scholar record to database. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSelect = async (demoId: string) => {
    setErrorMessage('');
    setNoAccountFound(false);
    setSuccessFeedback('');
    setLoading(true);
    try {
      const res = await loginWithDemo(demoId);
      if (res.success) {
        setSuccessFeedback(res.message || 'Signed in with verified Firebase demo account.');
        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess();
          } else {
            onNavigateToTab('explore-map');
          }
        }, 700);
      } else {
        setErrorMessage(
          res.message || 'Demo login failed. Please sign in with your registered email and password.'
        );
      }
    } catch {
      setErrorMessage('Could not reach Firebase Authentication for demo sign-in.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessFeedback('');
    setNoAccountFound(false);

    if (!forgotEmail.trim()) {
      setErrorMessage('Please provide your registered archival email.');
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword(forgotEmail);
      if (res.success) {
        setForgotEmailSent(true);
        setSuccessFeedback(
          res.message ||
            'If an account exists for this email address, a Firebase password reset link has been sent.'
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
            <span>Return to National Map & Living Traditions</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 text-[12px] font-medium text-[#8a726a] dark:text-[#a8978e]">
            <ShieldCheck className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
            <span>National Archival Identity Portal</span>
          </div>
        </div>

        {/* Main Grid: Left Archival Showcase & ID Card + Right Interactive Gateway */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Brand Emblem, Scholar Pass Mockup & Archival Privileges */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Header & Sanskrit Epigraph */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <img
                  alt="HeritageX"
                  className="h-10 sm:h-12 w-auto object-contain"
                  src={HERITAGE_LOGO}
                />
              </div>
              <h1 className="font-serif text-[28px] sm:text-[32px] font-bold text-[#1d1b18] dark:text-[#f6efe9] tracking-tight leading-tight mt-2">
                Scholar Citizen Portal
              </h1>
              <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                A sovereign digital gateway providing authenticated scholars, epigraphists, and craft patrons verified access to India&apos;s classical antiquity archives.
              </p>
              
              <div className="mt-1 p-2.5 rounded-xl bg-[#f5ede7] dark:bg-[#1f1714] border border-[#dec0b7]/50 dark:border-[#43352f]/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-serif italic text-[#8b4c00] dark:text-[#ffb778]">
                    &ldquo;सत्यमेव जयते नानृतम् • यतो धर्मस्ततो जयः&rdquo;
                  </span>
                </div>
                <span className="text-[10px] text-[#8a726a] dark:text-[#beada4] uppercase tracking-wider font-semibold">
                  Mundaka Up.
                </span>
              </div>
            </div>

            {/* Official Digital Archival Identity Pass Card Preview */}
            <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-[#2a1b14] via-[#1d130e] to-[#120a06] text-white p-5 shadow-xl border border-[#dec0b7]/40 dark:border-[#523d34] group">
              {/* Subtle Guilloche / Gold pattern accent */}
              <div className="absolute top-0 right-0 w-44 h-44 rounded-full bg-linear-to-bl from-amber-500/10 via-[#9f3c16]/10 to-transparent blur-xl pointer-events-none" />
              <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-emerald-500/5 blur-lg pointer-events-none" />

              {/* Pass Card Top Bar */}
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-300">
                    <Landmark className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] uppercase tracking-widest text-amber-200/90 font-bold">Government of India</span>
                    <span className="text-[11px] font-serif font-bold text-amber-100">Archaeological Archival Passport</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {displayUser.registryNumber}
                </span>
              </div>

              {/* Card User Info */}
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    alt={displayUser.name}
                    src={displayUser.avatar}
                    className="w-16 h-16 rounded-xl object-cover border-2 border-amber-400/40 shadow-md"
                  />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                </div>

                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-serif text-[16px] font-bold text-amber-50 truncate">
                      {displayUser.name}
                    </h3>
                  </div>
                  <p className="text-[11px] text-amber-300/90 font-semibold truncate">
                    {displayUser.role}
                  </p>
                  <p className="text-[10px] text-stone-300/80 truncate mt-0.5">
                    {displayUser.institution}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5 text-[9px] text-stone-400 font-mono">
                    <span>ID: {displayUser.scholarId}</span>
                    <span>•</span>
                    <span className="text-emerald-400 flex items-center gap-0.5 font-sans font-semibold">
                      <BadgeCheck className="w-3 h-3" /> Active
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Footer Details */}
              <div className="mt-4 pt-3 border-t border-amber-500/20 grid grid-cols-3 gap-2 text-center text-[10px]">
                <div className="bg-black/25 rounded-lg py-1.5 px-1">
                  <span className="text-stone-400 block text-[9px]">Monuments</span>
                  <span className="font-bold text-amber-200">{displayUser.savedMonumentsCount} Saved</span>
                </div>
                <div className="bg-black/25 rounded-lg py-1.5 px-1">
                  <span className="text-stone-400 block text-[9px]">Epigraphy</span>
                  <span className="font-bold text-amber-200">{displayUser.contributionsCount} Edicts</span>
                </div>
                <div className="bg-black/25 rounded-lg py-1.5 px-1">
                  <span className="text-stone-400 block text-[9px]">Honour</span>
                  <span className="font-bold text-amber-300 truncate block">{displayUser.badge}</span>
                </div>
              </div>
            </div>

            {/* Archival Scholar Privileges List */}
            <div className="p-4 rounded-2xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f]/60 flex flex-col gap-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b4c00] dark:text-[#ffb778] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Archival Scholar Privileges
              </span>
              <ul className="flex flex-col gap-2.5 text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0 mt-0.5" />
                  <span><strong>Heritage Archives:</strong> Explore state dossiers, interactive monument models, and historical timelines.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0 mt-0.5" />
                  <span><strong>Synced Marketplace:</strong> Save wishlists, shopping carts, and demo order history securely in Cloud Firestore.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0 mt-0.5" />
                  <span><strong>Heritage AI Dialogue:</strong> Context-aware Gemini responses distinguishing archaeological evidence from legend.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0 mt-0.5" />
                  <span><strong>Personal Collections:</strong> Sync saved trips, quiz progress, and editable scholar profile details.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Interactive Authentication Terminal */}
          <div className="lg:col-span-7">
            
            {/* If Already Authenticated: Show Active Session Overview with Account Switching */}
            {isAuthenticated && user && (
              <div className="mb-6 p-5 rounded-2xl bg-[#f9f2ed] dark:bg-[#1b1513] border border-emerald-600/30 dark:border-emerald-500/30 shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dec0b7]/40 dark:border-[#43352f]/40">
                  <div className="flex items-center gap-3">
                    <img
                      alt={user.name}
                      src={user.avatar}
                      className="w-12 h-12 rounded-full object-cover border-2 border-emerald-600 dark:border-emerald-400"
                    />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-800 dark:text-emerald-400">
                          Active Archival Session
                        </span>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      </div>
                      <h2 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                        {user.name}
                      </h2>
                      <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                        {user.role} • {user.institution}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={logout}
                    className="self-start sm:self-auto px-3 py-1.5 rounded-lg border border-[#dec0b7] dark:border-[#43352f] text-[12px] font-semibold text-[#57423b] dark:text-[#d6c6be] hover:text-[#9f3c16] dark:hover:text-[#ff8b66] hover:bg-white dark:hover:bg-[#251c18] transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => onNavigateToTab('explore-map')}
                    className="px-4 py-2 rounded-xl bg-[#9f3c16] text-white text-[13px] font-bold hover:bg-[#bf542c] transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
                  >
                    <span>Enter National Portal</span>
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
                    onClick={() => onNavigateToTab('shop-marketplace')}
                    className="px-3.5 py-2 rounded-xl bg-[#fff8f3] dark:bg-[#251c18] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-semibold border border-[#dec0b7]/60 dark:border-[#43352f] hover:border-[#9f3c16] transition-colors cursor-pointer"
                  >
                    Artisan Guild Market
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

                {/* Inline Edit Scholar Profile Form */}
                {editingProfile && (
                  <form
                    onSubmit={handleSaveProfile}
                    className="mt-4 pt-4 border-t border-[#dec0b7]/50 dark:border-[#43352f]/60 flex flex-col gap-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-[16px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                        Edit Scholar Profile
                      </h3>
                      <span className="text-[11px] text-[#8a726a] dark:text-[#beada4]">
                        Synced privately to Cloud Firestore
                      </span>
                    </div>

                    {/* Locked Read-Only Identity Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
                      <div className="p-2.5 rounded-lg bg-[#f3ede7] dark:bg-[#231b17] border border-[#dec0b7]/40 dark:border-[#43352f]/60">
                        <span className="block text-[9px] uppercase font-bold text-[#8a726a] dark:text-[#beada4]">
                          Email (Locked)
                        </span>
                        <span className="font-medium text-[#1d1b18] dark:text-[#f6efe9] truncate block">
                          {user.email}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#f3ede7] dark:bg-[#231b17] border border-[#dec0b7]/40 dark:border-[#43352f]/60">
                        <span className="block text-[9px] uppercase font-bold text-[#8a726a] dark:text-[#beada4]">
                          Role (Locked)
                        </span>
                        <span className="font-medium text-[#1d1b18] dark:text-[#f6efe9] truncate block">
                          {user.role}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#f3ede7] dark:bg-[#231b17] border border-[#dec0b7]/40 dark:border-[#43352f]/60">
                        <span className="block text-[9px] uppercase font-bold text-[#8a726a] dark:text-[#beada4]">
                          UID (Locked)
                        </span>
                        <span className="font-mono text-[#1d1b18] dark:text-[#f6efe9] truncate block">
                          {user.id}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1">
                          Display Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full px-3 py-2 rounded-lg bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1">
                          Institution / Organization
                        </label>
                        <input
                          type="text"
                          value={profileInstitution}
                          onChange={(e) => setProfileInstitution(e.target.value)}
                          placeholder="e.g. Deccan College"
                          className="w-full px-3 py-2 rounded-lg bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1">
                          Department / Cell
                        </label>
                        <input
                          type="text"
                          value={profileDepartment}
                          onChange={(e) => setProfileDepartment(e.target.value)}
                          placeholder="e.g. Rock-Cut Architecture"
                          className="w-full px-3 py-2 rounded-lg bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1">
                          Avatar Image URL (https://)
                        </label>
                        <input
                          type="url"
                          value={profileAvatar}
                          onChange={(e) => setProfileAvatar(e.target.value)}
                          placeholder="https://..."
                          className="w-full px-3 py-2 rounded-lg bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30"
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
                        <span>{profileSaving ? 'Saving...' : 'Save Changes'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProfile(false);
                          setProfileFeedback(null);
                        }}
                        className="px-4 py-2 rounded-lg border border-[#dec0b7] dark:border-[#43352f] text-[12px] font-semibold text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#251c18] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Terminal Main Card */}
            <div className="bg-[#fff8f3] dark:bg-[#181210] rounded-2xl border border-[#dec0b7]/60 dark:border-[#43352f]/70 shadow-lg p-6 sm:p-8">
              
              {/* Terminal Header & Mode Selector */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-[#dec0b7]/40 dark:border-[#43352f]/40">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b4c00] dark:text-[#ffb778]">
                    Scholar Credentials
                  </span>
                  <h2 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                    {mode === 'signin' && 'Archival Sign In'}
                    {mode === 'signup' && 'Enroll Scholar Account'}
                    {mode === 'forgot' && 'Passcode Recovery'}
                    {mode === 'reset-confirm' && 'Set New Passcode'}
                  </h2>
                </div>

                {/* Tab Switcher */}
                {(mode === 'signin' || mode === 'signup') && (
                  <div className="flex items-center gap-1 p-1 bg-[#f1e8e2] dark:bg-[#231b17] rounded-xl border border-[#dec0b7]/50 dark:border-[#43352f]/60 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        setErrorMessage('');
                        setSuccessFeedback('');
                      }}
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
                      onClick={() => {
                        setMode('signup');
                        setErrorMessage('');
                        setSuccessFeedback('');
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
                        mode === 'signup'
                          ? 'bg-[#fff8f3] dark:bg-[#34241d] text-[#1d1b18] dark:text-white shadow-xs'
                          : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f6efe9]'
                      }`}
                    >
                      New Scholar
                    </button>
                  </div>
                )}
              </div>

              {/* Instant 1-Click Demo Profiles Picker (Super convenient for reviewers!) */}
              <div className="mb-6 p-3.5 rounded-xl bg-[#f9f2ed] dark:bg-[#201815] border border-[#dec0b7]/60 dark:border-[#43352f]/60">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b4c00] dark:text-[#ffb778] flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5" /> Quick Demo Scholar Passports (1-Click)
                  </span>
                  <span className="text-[10px] text-[#8a726a] dark:text-[#beada4]">Instant Sign-In</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {DEMO_USERS.map((demo) => {
                    const isCurrent = user?.id === demo.id;
                    return (
                      <button
                        key={demo.id}
                        type="button"
                        onClick={() => {
                          setSignInEmail(demo.email);
                          handleDemoSelect(demo.id);
                        }}
                        className={`text-left p-2.5 rounded-lg border transition-all flex items-center gap-2 cursor-pointer ${
                          isCurrent
                            ? 'bg-[#ffdbcf]/60 dark:bg-[#3d1b10] border-[#9f3c16] dark:border-[#ff8b66] ring-1 ring-[#9f3c16]/30'
                            : 'bg-white dark:bg-[#19120f] border-[#dec0b7]/50 dark:border-[#43352f] hover:border-[#9f3c16]/50'
                        }`}
                      >
                        <img
                          alt={demo.name}
                          src={demo.avatar}
                          className="w-8 h-8 rounded-full object-cover shrink-0 border border-[#dec0b7]"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-serif text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
                            {demo.name.split(' ')[0]}
                          </span>
                          <span className="text-[10px] text-[#9f3c16] dark:text-[#ff8b66] font-semibold truncate">
                            {demo.badge.split(' ')[0]} {demo.badge.split(' ')[1] || ''}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Feedback messages */}
              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300 text-[12px] flex flex-col gap-2"
                  >
                    <div className="flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span className="font-medium leading-relaxed">{errorMessage}</span>
                    </div>

                    {noAccountFound && (
                      <div className="pt-2 mt-0.5 border-t border-red-200/80 dark:border-red-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-[11px] text-red-700 dark:text-red-300">
                          Unregistered email in database. Would you like to create an account?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSignUpEmail(signInEmail);
                            setMode('signup');
                            setErrorMessage('');
                            setNoAccountFound(false);
                          }}
                          className="px-3 py-1 rounded-lg bg-[#9f3c16] text-white text-[11px] font-bold hover:bg-[#bf542c] transition-colors cursor-pointer self-start sm:self-auto flex items-center gap-1 shadow-xs"
                        >
                          <span>Sign Up With This Email</span>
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
                    className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-[12px] flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{successFeedback}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* MODE 1: SIGN IN FORM */}
              {mode === 'signin' && (
                <form onSubmit={handleSignInSubmit} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                      Archival ID / Citizen Scholar Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={signInEmail}
                        onChange={(e) => setSignInEmail(e.target.value)}
                        placeholder="aaradhy6.chaudhari8b@gmail.com or #IN-8821"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                        Archival Security Passcode
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(signInEmail);
                          setMode('forgot');
                          setErrorMessage('');
                        }}
                        className="text-[11px] font-semibold text-[#8b4c00] dark:text-[#ffb778] hover:underline cursor-pointer"
                      >
                        Forgot Passcode?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="p-1 text-[#8a726a] hover:text-[#1d1b18] dark:hover:text-[#f6efe9] absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                        title={showPassword ? 'Hide passcode' : 'Show passcode'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Workstation remember checkbox */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-[#dec0b7] text-[#9f3c16] focus:ring-[#9f3c16] w-4 h-4 cursor-pointer accent-[#9f3c16]"
                      />
                      <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                        Remember this workstation session
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 w-full py-3 rounded-xl bg-[#9f3c16] text-white font-bold text-[14px] hover:bg-[#bf542c] active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <RotateCcw className="w-4 h-4 animate-spin" />
                        <span>Verifying Archival Credentials...</span>
                      </>
                    ) : (
                      <>
                        <span>Authenticate &amp; Enter Portal</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* MODE 2: SIGN UP / ENROLL SCHOLAR FORM */}
              {mode === 'signup' && (
                <form onSubmit={handleSignUpSubmit} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                      Full Legal / Scholar Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={signUpName}
                        onChange={(e) => setSignUpName(e.target.value)}
                        placeholder="e.g. Dr. Rameshwar Sharma"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                      Institutional / Research Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={signUpEmail}
                        onChange={(e) => setSignUpEmail(e.target.value)}
                        placeholder="scholar@heritagex.gov.in"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                        Archival Role / Discipline
                      </label>
                      <select
                        value={signUpRole}
                        onChange={(e) => setSignUpRole(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all cursor-pointer"
                      >
                        <option>Archaeologist &amp; Epigraphist</option>
                        <option>GI Artisan &amp; Master Weaver</option>
                        <option>Museum Curator &amp; Historian</option>
                        <option>Heritage Traveler &amp; Citizen Scholar</option>
                        <option>University Research Fellow</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                        Affiliation / University / Guild
                      </label>
                      <div className="relative">
                        <Building className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={signUpInstitution}
                          onChange={(e) => setSignUpInstitution(e.target.value)}
                          placeholder="e.g. ASI Deccan Circle / Guild"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                        Create Security Passcode
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={signUpPassword}
                          onChange={(e) => setSignUpPassword(e.target.value)}
                          placeholder="Min 6 characters"
                          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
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
                        Confirm Security Passcode
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          value={signUpPasswordConfirm}
                          onChange={(e) => setSignUpPasswordConfirm(e.target.value)}
                          placeholder="Re-enter passcode"
                          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a]/60 text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30 focus:border-[#9f3c16] transition-all"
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
                  </div>

                  {/* Ethical Agreement Checkbox */}
                  <div className="pt-1">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreedTerms}
                        onChange={(e) => setAgreedTerms(e.target.checked)}
                        className="mt-0.5 rounded border-[#dec0b7] text-[#9f3c16] focus:ring-[#9f3c16] w-4 h-4 cursor-pointer accent-[#9f3c16]"
                      />
                      <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be] leading-normal">
                        I pledge to uphold the <strong>Antiquities &amp; Art Treasures Act (1972)</strong>, preserve sacred cultural sites, and promote authenticated Indian GI craftsmanship.
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 w-full py-3 rounded-xl bg-[#9f3c16] text-white font-bold text-[14px] hover:bg-[#bf542c] active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <RotateCcw className="w-4 h-4 animate-spin" />
                        <span>Generating Archival Record...</span>
                      </>
                    ) : (
                      <>
                        <span>Provision Scholar Passport &amp; Register</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* MODE 3: FORGOT PASSWORD / FIREBASE PASSWORD RESET */}
              {mode === 'forgot' && (
                <form onSubmit={handleForgotSubmit} className="flex flex-col gap-4">
                  <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                    Enter the email address registered with your HeritageX account. Firebase Authentication will send a secure password reset link directly to your inbox.
                  </p>

                  <div>
                    <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                      Archival Identity Email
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
                        placeholder="scholar@heritagex.gov.in"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] border border-[#dec0b7]/70 dark:border-[#43352f] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]"
                      />
                    </div>
                  </div>

                  {forgotEmailSent && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-[12px] text-emerald-900 dark:text-emerald-200 leading-relaxed">
                      <strong>Check your inbox (and spam folder).</strong> Follow the link sent by Firebase Authentication to choose a new passcode, then return here to sign in.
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
                        setMode('signin');
                        setErrorMessage('');
                        setSuccessFeedback('');
                        setForgotEmailSent(false);
                      }}
                      className="px-4 py-2.5 rounded-xl border border-[#dec0b7] dark:border-[#43352f] text-[13px] font-semibold text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#231b17] transition-colors cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}

              {/* MODE 4: CONFIRM PASSWORD RESET FROM FIREBASE EMAIL LINK (?mode=resetPassword&oobCode=...) */}
              {mode === 'reset-confirm' && (
                <div className="flex flex-col gap-4">
                  {resetVerifying ? (
                    <div className="py-8 flex flex-col items-center gap-3 text-center">
                      <RotateCcw className="w-6 h-6 animate-spin text-[#9f3c16] dark:text-[#ff8b66]" />
                      <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be]">
                        Verifying your Firebase password reset link...
                      </p>
                    </div>
                  ) : resetCompleted ? (
                    <div className="flex flex-col gap-4">
                      <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-[13px] text-emerald-900 dark:text-emerald-200 leading-relaxed">
                        <strong>Password updated successfully.</strong> Sign in below using your new passcode.
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signin');
                          setNewResetPassword('');
                          setNewResetPasswordConfirm('');
                          setErrorMessage('');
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
                            setMode('forgot');
                            setErrorMessage('');
                          }}
                          className="px-4 py-2.5 rounded-xl bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[13px] font-bold cursor-pointer"
                        >
                          Request New Reset Link
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (onClearResetCode) onClearResetCode();
                            setMode('signin');
                            setErrorMessage('');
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
                        Choose a new passcode for{' '}
                        <strong className="text-[#1d1b18] dark:text-[#f6efe9]">
                          {resetAccountEmail || 'your HeritageX account'}
                        </strong>
                        .
                      </p>

                      <div>
                        <label className="block text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mb-1.5">
                          New Security Passcode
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
                          Confirm New Passcode
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-[#8a726a] dark:text-[#beada4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            value={newResetPasswordConfirm}
                            onChange={(e) => setNewResetPasswordConfirm(e.target.value)}
                            placeholder="Re-enter new passcode"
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
                          {loading ? 'Updating Passcode...' : 'Save New Passcode'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (onClearResetCode) onClearResetCode();
                            setMode('signin');
                            setErrorMessage('');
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

              {/* Bottom National Repository Trust Notice */}
              <div className="mt-8 pt-5 border-t border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8a726a] dark:text-[#a8978e]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
                  <span>Protected under the Antiquities &amp; Art Treasures Act</span>
                </div>
                <span>HeritageX Cultural Preservation Trust</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
