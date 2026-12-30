import React, { useState, useRef, useEffect } from 'react';
import { HERITAGE_LOGO } from '../data/heritageData.ts';
import { useLanguage, SUPPORTED_LANGUAGES } from '../context/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import {
  Search,
  Heart,
  ShoppingBag,
  Languages,
  ChevronDown,
  Sparkles,
  Menu,
  X,
  Check,
  Sun,
  Moon,
  ShieldCheck,
  Award,
  LogOut,
  KeyRound,
  UserPlus,
  Users,
  BadgeCheck,
  Compass,
  Landmark,
  Palette,
  MapPin,
  Store,
  HelpCircle,
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onNavigateToAuth: (mode?: 'signin' | 'signup' | 'forgot') => void;
  openSearch: () => void;
  openWishlist: () => void;
  openCart: () => void;
  openAIModal: () => void;
  wishlistCount: number;
  cartCount: number;
  selectedState?: string | null;
  onClearSelectedState?: () => void;
  onSelectState?: (stateName: string) => void;
}

function getHeaderInitials(name?: string | null): string {
  const clean = (name || '').trim();
  if (!clean) return 'HX';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  onNavigateToAuth,
  openSearch,
  openWishlist,
  openCart,
  openAIModal,
  wishlistCount,
  cartCount,
  selectedState,
  onClearSelectedState,
}) => {
  const { currentLang, setLanguage, t } = useLanguage();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { user, firebaseUser, authState, isAuthenticated, emailVerified, logout } = useAuth();

  const resolvedName = (() => {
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
  })();

  const resolvedAvatar = user ? (user.avatar || user.photoURL || '') : (firebaseUser?.photoURL || '');
  const resolvedEmail = user?.email || firebaseUser?.email || '';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileLangExpanded, setMobileLangExpanded] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click, Escape key, or desktop resize
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (langMenuRef.current && !langMenuRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
      if (headerRef.current && !headerRef.current.contains(target)) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangMenuOpen(false);
        setProfileOpen(false);
        setMobileMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const navLinks = [
    { id: 'explore-map', label: t('nav.exploreMap'), Icon: Compass },
    { id: 'heritage-and-history', label: t('nav.heritageHistory'), Icon: Landmark },
    { id: 'living-culture', label: t('nav.livingCulture'), Icon: Palette },
    { id: 'tourism', label: t('nav.tourism'), Icon: MapPin },
    { id: 'shop-marketplace', label: t('nav.shopMarketplace'), Icon: Store },
    { id: 'heritage-quiz', label: t('nav.heritageQuiz'), Icon: HelpCircle },
    { id: 'ai-assistant', label: t('nav.aiAssistant'), Icon: Sparkles, isAccent: true },
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    setLangMenuOpen(false);
    setProfileOpen(false);
    if (id === 'ai-assistant') {
      openAIModal();
    } else {
      if (onClearSelectedState) onClearSelectedState();
      setCurrentTab(id);
    }
  };

  const activeLanguageOption =
    SUPPORTED_LANGUAGES.find((l) => l.code === currentLang) || SUPPORTED_LANGUAGES[0];

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 w-full z-[1100] bg-[#fff8f3]/95 dark:bg-[#140f0c]/95 backdrop-blur-md border-b border-[#dec0b7]/35 dark:border-[#382b24]/50 transition-colors duration-200"
    >
      {/* Primary Top Bar */}
      <div className="h-16 lg:h-14 xl:h-16 max-w-[1440px] 2xl:max-w-[1660px] mx-auto px-3 sm:px-5 lg:px-6 xl:px-5 min-[1360px]:px-6 min-[1440px]:px-8 2xl:px-10 flex items-center justify-between gap-2 sm:gap-3 xl:gap-4 2xl:gap-6">
        {/* Left: Brand Logo */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              if (onClearSelectedState) onClearSelectedState();
              setCurrentTab('explore-map');
            }}
            className="flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9f3c16]/50 rounded-lg cursor-pointer group text-left py-1"
            aria-label="HeritageX Home"
          >
            <img
              alt="HeritageX Logo"
              className="h-9 sm:h-10 xl:h-9 min-[1360px]:h-[38px] 2xl:h-[42px] w-auto max-w-[140px] sm:max-w-[180px] object-contain transition-opacity group-hover:opacity-90"
              src={HERITAGE_LOGO}
            />
          </button>
        </div>

        {/* Center: Primary Navigation on Standard Laptop / Desktop (1280px+) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex flex-1 min-w-0 items-center justify-center gap-1 min-[1360px]:gap-2.5 min-[1440px]:gap-3 2xl:gap-4 h-full px-1 min-[1440px]:px-2 overflow-x-auto scrollbar-none"
        >
          {navLinks.map((link) => {
            const isActive = currentTab === link.id && !selectedState;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`relative shrink-0 h-full px-1.5 min-[1360px]:px-2 min-[1480px]:px-2.5 2xl:px-3 text-[12px] min-[1440px]:text-[12.5px] 2xl:text-[13px] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'text-[#9f3c16] dark:text-[#ff8b66] font-semibold'
                    : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f7efe9] font-medium'
                }`}
              >
                {link.isAccent && (
                  <Sparkles
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'text-[#9f3c16] dark:text-[#ff8b66]' : 'text-[#8b4c00] dark:text-[#ffb778]'
                    }`}
                  />
                )}
                <span>{link.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 inset-x-1.5 min-[1480px]:inset-x-2.5 h-[2px] bg-[#9f3c16] dark:bg-[#ff8b66] rounded-t-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Streamlined Responsive Utility Cluster */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-[1440px]:gap-2.5 shrink-0">
          {/* Quick Search Trigger (Always visible across all viewports) */}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              openSearch();
            }}
            className="h-9 min-w-[36px] flex items-center justify-center gap-2 px-2 2xl:pl-3 2xl:pr-2.5 rounded-lg bg-[#f3ede7]/70 dark:bg-[#201815] hover:bg-[#ede7e2] dark:hover:bg-[#2b211c] text-[#57423b] dark:text-[#d6c6be] border border-[#dec0b7]/40 dark:border-[#43352f]/60 transition-colors cursor-pointer"
            type="button"
            title="Search archives (Cmd+K)"
            aria-label="Open search dialog"
          >
            <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#9f3c16] dark:text-[#ff8b66] shrink-0" />
            <span className="text-[12px] text-[#8a726a] dark:text-[#beada4] hidden 2xl:inline whitespace-nowrap">
              Search...
            </span>
            <kbd className="hidden 2xl:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#fff8f3] dark:bg-[#2b211c] text-[#8a726a] dark:text-[#beada4] border border-[#dec0b7]/40 dark:border-[#43352f]/50">
              ⌘K
            </kbd>
          </button>

          {/* Language Selector (Tablet/Desktop top bar; also inside Mobile Drawer < 1024px) */}
          <div className="relative hidden md:block" ref={langMenuRef}>
            <button
              onClick={() => {
                setProfileOpen(false);
                setLangMenuOpen(!langMenuOpen);
              }}
              className="h-9 flex items-center gap-1 px-2 2xl:px-2.5 rounded-lg bg-[#f3ede7]/70 dark:bg-[#201815] hover:bg-[#ede7e2] dark:hover:bg-[#2b211c] text-[#1d1b18] dark:text-[#f7efe9] border border-[#dec0b7]/40 dark:border-[#43352f]/60 text-[11px] font-semibold transition-colors cursor-pointer"
              type="button"
              title="Change Language"
              aria-label="Select language"
              aria-expanded={langMenuOpen}
            >
              <Languages className="w-3.5 h-3.5 text-[#8b4c00] dark:text-[#ffb778]" />
              <span className="font-bold uppercase tracking-wider">{currentLang}</span>
              <ChevronDown
                className={`w-3 h-3 text-[#8a726a] transition-transform ${langMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {langMenuOpen && (
              <div className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-auto sm:mt-2 w-56 max-w-[calc(100vw-1.5rem)] bg-[#fff8f3] dark:bg-[#1b1513] border border-[#dec0b7]/80 dark:border-[#43352f] rounded-xl shadow-lg py-1.5 z-[1120] animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3.5 py-1.5 text-[10px] uppercase font-bold tracking-wider text-[#8b4c00] dark:text-[#ffb778] border-b border-[#dec0b7]/30 dark:border-[#43352f]/40 flex items-center justify-between">
                  <span>{t('header.selectLanguage')}</span>
                  <span className="text-[9px] text-[#8a726a] font-normal">{SUPPORTED_LANGUAGES.length}</span>
                </div>
                <div className="py-1 max-h-[65vh] overflow-y-auto">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const isSelected = currentLang === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-[12px] transition-colors cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#f3ede7] dark:bg-[#2c211c] text-[#9f3c16] dark:text-[#ff8b66] font-bold'
                            : 'text-[#1d1b18] dark:text-[#f6efe9] hover:bg-[#f9f2ed] dark:hover:bg-[#241b17]'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-semibold flex items-center gap-1.5">
                            {lang.nativeName}
                            <span className="text-[10px] font-normal text-[#57423b] dark:text-[#d6c6be]">
                              ({lang.label})
                            </span>
                          </span>
                          <span className="text-[9px] text-[#8a726a] dark:text-[#a8978e]">{lang.script} script</span>
                        </div>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[#9f3c16] dark:text-[#ff8b66] stroke-[2.5]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle (Visible sm+ in top bar; always inside Mobile Drawer < lg) */}
          <button
            type="button"
            onClick={toggleTheme}
            className="hidden sm:flex w-9 h-9 items-center justify-center rounded-lg bg-[#f3ede7]/70 dark:bg-[#201815] hover:bg-[#ede7e2] dark:hover:bg-[#2b211c] text-[#57423b] dark:text-[#d6c6be] border border-[#dec0b7]/40 dark:border-[#43352f]/60 transition-colors cursor-pointer"
            title={resolvedTheme === 'dark' ? t('theme.toggleLight') : t('theme.toggleDark')}
            aria-label="Toggle display theme"
          >
            {resolvedTheme === 'dark' ? (
              <Moon className="w-4 h-4 text-amber-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-700" />
            )}
          </button>

          {/* Saved Wishlist (Visible 400px+ in top bar; always inside Mobile Drawer < lg) */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openWishlist();
            }}
            aria-label="Saved Wishlist"
            title={t('header.wishlist')}
            className="relative hidden min-[400px]:flex w-9 h-9 items-center justify-center rounded-lg text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f7efe9] hover:bg-[#f3ede7] dark:hover:bg-[#281f1a] transition-colors cursor-pointer"
          >
            <Heart className="w-4 h-4" />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 flex items-center justify-center min-w-[14px] h-3.5 px-1 rounded-full bg-[#a53934] text-white text-[9px] font-bold leading-none">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Artisan Cart (Always visible in top bar + Mobile Drawer) */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openCart();
            }}
            aria-label="Artisan Cart"
            title={t('header.cart')}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f7efe9] hover:bg-[#f3ede7] dark:hover:bg-[#281f1a] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 flex items-center justify-center min-w-[14px] h-3.5 px-1 rounded-full bg-[#9f3c16] text-white text-[9px] font-bold leading-none">
                {cartCount}
              </span>
            )}
          </button>

          {/* Auth Loading State / Authenticated Profile / Sign In + Create Account */}
          {authState === 'loading' ? (
            <div
              className="h-9 w-9 sm:w-20 rounded-lg bg-[#f3ede7] dark:bg-[#201815] border border-[#dec0b7]/40 dark:border-[#43352f]/60 shrink-0"
              aria-label="Checking session"
            />
          ) : isAuthenticated && user ? (
            <div className="relative flex items-center pl-0.5 shrink-0" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setLangMenuOpen(false);
                  setMobileMenuOpen(false);
                  setProfileOpen(!profileOpen);
                }}
                aria-label="User Profile Menu"
                aria-expanded={profileOpen}
                className="relative flex items-center p-0.5 rounded-full hover:ring-2 hover:ring-[#9f3c16]/30 transition-all cursor-pointer"
              >
                {resolvedAvatar ? (
                  <img
                    alt={resolvedName}
                    className="w-8 h-8 rounded-full object-cover border border-[#dec0b7] dark:border-[#43352f]"
                    src={resolvedAvatar}
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#9f3c16] text-white text-[11px] font-bold flex items-center justify-center border border-[#dec0b7] dark:border-[#43352f]">
                    {getHeaderInitials(resolvedName)}
                  </div>
                )}
                <span
                  className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-[#fff8f3] dark:ring-[#140f0c] ${
                    emailVerified ? 'bg-emerald-600' : 'bg-amber-500'
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-11 w-72 max-w-[calc(100vw-1.5rem)] bg-[#fff8f3] dark:bg-[#1b1513] border border-[#dec0b7]/80 dark:border-[#43352f] rounded-xl shadow-xl p-4 z-[1120] animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#dec0b7]/40 dark:border-[#43352f]/40">
                    {resolvedAvatar ? (
                      <img
                        alt={resolvedName}
                        className="w-10 h-10 rounded-full object-cover border border-[#9f3c16]/30 shrink-0"
                        src={resolvedAvatar}
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#9f3c16] text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                        {getHeaderInitials(resolvedName)}
                      </div>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="font-serif text-[14px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
                        {resolvedName}
                      </span>
                      <span className="text-[11px] font-semibold text-[#9f3c16] dark:text-[#ff8b66] truncate">
                        {user.role}
                      </span>
                      <span className="text-[11px] text-[#8a726a] dark:text-[#beada4] truncate">
                        {resolvedEmail}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-col gap-1.5 text-[11px] text-[#57423b] dark:text-[#d6c6be]">
                    <div className="flex items-center justify-between">
                      <span>Status</span>
                      <span
                        className={`font-semibold flex items-center gap-1 ${
                          emailVerified
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        <BadgeCheck className="w-3.5 h-3.5" />
                        {emailVerified ? 'Verified' : 'Verification Pending'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Fellowship</span>
                      <span className="font-semibold text-[#1d1b18] dark:text-[#f6efe9] flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-600" /> {user.badge}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Registry ID</span>
                      <span className="font-mono text-[10px] text-[#8a726a] dark:text-[#a8978e]">
                        {user.registryNumber}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onNavigateToAuth('signin');
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-[12px] font-semibold text-[#9f3c16] dark:text-[#ff8b66] hover:bg-[#f3ede7] dark:hover:bg-[#281f1a] transition-colors cursor-pointer flex items-center justify-between"
                    >
                      <span>Account &amp; Profile</span>
                      <span>→</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setProfileOpen(false);
                        await logout();
                        onNavigateToAuth('signin');
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-[12px] font-medium text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#281f1a] transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Switch Account</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setProfileOpen(false);
                        await logout();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-[12px] font-medium text-[#8a726a] dark:text-[#beada4] hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateToAuth('signin');
                }}
                className="h-9 flex items-center gap-1.5 px-2.5 sm:px-3 rounded-lg border border-[#dec0b7] dark:border-[#43352f] bg-[#fff8f3] dark:bg-[#201815] text-[#1d1b18] dark:text-[#f6efe9] text-[11.5px] sm:text-[12px] font-semibold hover:border-[#9f3c16] hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors cursor-pointer whitespace-nowrap"
                title="Sign In to HeritageX"
              >
                <KeyRound className="w-3.5 h-3.5 shrink-0" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateToAuth('signup');
                }}
                className="hidden sm:flex h-9 items-center gap-1.5 px-2.5 xl:px-3 rounded-lg bg-[#9f3c16] text-white text-[12px] font-semibold hover:bg-[#bf542c] transition-colors cursor-pointer whitespace-nowrap"
                title="Create a New HeritageX Account"
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span>Create Account</span>
              </button>
            </div>
          )}

          {/* Mobile & Tablet Menu Hamburger (< 1024px) */}
          <button
            type="button"
            onClick={() => {
              setLangMenuOpen(false);
              setProfileOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg border border-[#dec0b7]/45 dark:border-[#43352f]/70 bg-[#f3ede7]/70 dark:bg-[#201815] text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2b211c] cursor-pointer shrink-0"
            aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Small-Laptop Secondary Navigation Row (1024px – 1279px) so all 7 links fit without horizontal clipping */}
      <nav
        aria-label="Primary Navigation"
        className="hidden lg:flex xl:hidden h-10 border-t border-[#dec0b7]/25 dark:border-[#382b24]/40 max-w-[1440px] mx-auto px-4 lg:px-8 items-center justify-center gap-2.5 lg:gap-3.5 overflow-x-auto scrollbar-none"
      >
        {navLinks.map((link) => {
          const isActive = currentTab === link.id && !selectedState;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNavClick(link.id)}
              className={`relative shrink-0 h-full px-3 text-[12.5px] transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'text-[#9f3c16] dark:text-[#ff8b66] font-semibold'
                  : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f7efe9] font-medium'
              }`}
            >
              {link.isAccent && (
                <Sparkles
                  className={`w-3.5 h-3.5 ${
                    isActive ? 'text-[#9f3c16] dark:text-[#ff8b66]' : 'text-[#8b4c00] dark:text-[#ffb778]'
                  }`}
                />
              )}
              <span>{link.label}</span>
              {isActive && (
                <span className="absolute bottom-0 inset-x-3 h-[2px] bg-[#9f3c16] dark:bg-[#ff8b66] rounded-t-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Mobile & Tablet Drawer Menu (< 1024px) */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-label="Mobile Navigation"
          className="lg:hidden bg-[#fff8f3] dark:bg-[#1a1412] border-t border-b border-[#dec0b7] dark:border-[#43352f] px-4 sm:px-6 py-5 flex flex-col gap-5 shadow-xl animate-in slide-in-from-top duration-200 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain"
        >
          {/* Section 1: Quick Search */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openSearch();
            }}
            className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/60 dark:border-[#43352f]/70 text-[#57423b] dark:text-[#d6c6be] flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Search className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0" />
              <span className="text-[13px] font-medium text-[#1d1b18] dark:text-[#f6efe9] truncate">
                {t('header.searchPlaceholder')}
              </span>
            </div>
            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#ede7e2] dark:bg-[#2e231e] text-[#8a726a] dark:text-[#beada4] shrink-0">
              ⌘K
            </kbd>
          </button>

          {/* Section 2: Explore & Navigate */}
          <div className="flex flex-col gap-1.5">
            <span className="px-2 pb-1 text-[10px] uppercase font-bold tracking-wider text-[#8b4c00] dark:text-[#ffb778]">
              Explore &amp; Navigate
            </span>
            {navLinks.map((link) => {
              const isActive = currentTab === link.id && !selectedState;
              const NavIcon = link.Icon;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors flex items-center justify-between cursor-pointer ${
                    isActive
                      ? 'bg-[#f3ede7] dark:bg-[#2c211c] text-[#9f3c16] dark:text-[#ff8b66] font-semibold'
                      : 'text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#221a16]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <NavIcon
                      className={`w-4 h-4 shrink-0 ${
                        isActive || link.isAccent
                          ? 'text-[#9f3c16] dark:text-[#ff8b66]'
                          : 'text-[#8a726a] dark:text-[#beada4]'
                      }`}
                    />
                    <span className="truncate">{link.label}</span>
                  </div>
                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-[#9f3c16] dark:bg-[#ff8b66] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Section 3: Collections & Preferences */}
          <div className="pt-3 border-t border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-col gap-2">
            <span className="px-2 pb-1 text-[10px] uppercase font-bold tracking-wider text-[#8b4c00] dark:text-[#ffb778]">
              Collections &amp; Preferences
            </span>

            {/* Favorites / Wishlist */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openWishlist();
              }}
              className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium text-[#1d1b18] dark:text-[#f6efe9] hover:bg-[#f3ede7] dark:hover:bg-[#221a16] flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-[#a53934] dark:text-[#ff8a82]" />
                <span>{t('header.wishlist')}</span>
              </div>
              {wishlistCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#a53934] text-white text-[11px] font-bold">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Artisan Cart */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openCart();
              }}
              className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium text-[#1d1b18] dark:text-[#f6efe9] hover:bg-[#f3ede7] dark:hover:bg-[#221a16] flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
                <span>{t('header.cart')}</span>
              </div>
              {cartCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#9f3c16] text-white text-[11px] font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Theme Mode Switch */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium text-[#1d1b18] dark:text-[#f6efe9] hover:bg-[#f3ede7] dark:hover:bg-[#221a16] flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                {resolvedTheme === 'dark' ? (
                  <Moon className="w-4 h-4 text-amber-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-700" />
                )}
                <span>{t('theme.mode')}</span>
              </div>
              <span className="text-[12px] font-semibold text-[#8b4c00] dark:text-[#ffb778]">
                {resolvedTheme === 'dark' ? t('theme.dark') : t('theme.light')}
              </span>
            </button>

            {/* Language Selector Accordion */}
            <div className="rounded-xl border border-[#dec0b7]/50 dark:border-[#43352f]/60 bg-[#f9f2ed]/70 dark:bg-[#201815] overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileLangExpanded((prev) => !prev)}
                aria-expanded={mobileLangExpanded}
                className="w-full min-h-[44px] text-left px-3.5 py-2.5 text-[13.5px] font-medium text-[#1d1b18] dark:text-[#f6efe9] flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Languages className="w-4 h-4 text-[#8b4c00] dark:text-[#ffb778]" />
                  <span>{t('header.selectLanguage')}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#9f3c16] dark:text-[#ff8b66]">
                  <span>{activeLanguageOption.nativeName}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${mobileLangExpanded ? 'rotate-180' : ''}`}
                  />
                </div>
              </button>

              {mobileLangExpanded && (
                <div className="px-2.5 pb-2.5 pt-1 grid grid-cols-2 gap-1.5 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const isSelected = currentLang === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setMobileLangExpanded(false);
                        }}
                        className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-left text-[12px] flex items-center justify-between gap-1 cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#9f3c16] text-white font-semibold'
                            : 'bg-[#fff8f3] dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] border border-[#dec0b7]/40 dark:border-[#43352f]/50'
                        }`}
                      >
                        <span className="truncate">
                          {lang.nativeName} <span className="opacity-75 text-[10px]">({lang.code.toUpperCase()})</span>
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Section 4: Account & Authentication */}
          <div className="pt-3 border-t border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-col gap-2">
            <span className="px-2 text-[10px] uppercase font-bold tracking-wider text-[#8b4c00] dark:text-[#ffb778]">
              Account &amp; Access
            </span>
            {isAuthenticated && user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateToAuth('signin');
                  }}
                  className="w-full min-h-[48px] text-left px-3.5 py-2.5 rounded-xl bg-[#f5ede7] dark:bg-[#201815] border border-[#dec0b7]/50 dark:border-[#43352f]/70 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {resolvedAvatar ? (
                      <img
                        alt={resolvedName}
                        src={resolvedAvatar}
                        className="w-8 h-8 rounded-full object-cover border border-[#9f3c16]/40 shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#9f3c16] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {getHeaderInitials(resolvedName)}
                      </div>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
                        {resolvedName}
                      </span>
                      <span className="text-[11px] text-[#57423b] dark:text-[#beada4] truncate">
                        {user.role}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11.5px] font-bold text-[#9f3c16] dark:text-[#ff8b66] shrink-0 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Manage →</span>
                  </span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await logout();
                      onNavigateToAuth('signin');
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-[#dec0b7] dark:border-[#43352f] text-[12.5px] font-semibold text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#221a16] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Users className="w-4 h-4 shrink-0" />
                    <span>Switch Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await logout();
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-red-200 dark:border-red-900/50 text-[12.5px] font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateToAuth('signin');
                  }}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f5ede7] dark:bg-[#201815] text-[13px] font-semibold text-[#1d1b18] dark:text-[#f6efe9] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateToAuth('signup');
                  }}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#9f3c16] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
