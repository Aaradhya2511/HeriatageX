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
  KeyRound
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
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

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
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
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (langMenuRef.current && !langMenuRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { id: 'explore-map', label: t('nav.exploreMap') },
    { id: 'heritage-and-history', label: t('nav.heritageHistory') },
    { id: 'living-culture', label: t('nav.livingCulture') },
    { id: 'tourism', label: t('nav.tourism') },
    { id: 'shop-marketplace', label: t('nav.shopMarketplace') },
    { id: 'heritage-quiz', label: t('nav.heritageQuiz') },
    { id: 'ai-assistant', label: t('nav.aiAssistant'), icon: true },
  ];

  const handleNavClick = (id: string) => {
    if (id === 'ai-assistant') {
      openAIModal();
    } else {
      setCurrentTab(id);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-[#fff8f3]/95 dark:bg-[#140f0c]/95 backdrop-blur-md border-b border-[#dec0b7]/35 dark:border-[#382b24]/50 transition-colors duration-200">
      <div className="h-16 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
        
        {/* Left: Brand Logo */}
        <div className="flex items-center shrink-0">
          <button
            onClick={() => {
              if (onClearSelectedState) onClearSelectedState();
              setCurrentTab('explore-map');
            }}
            className="flex items-center focus:outline-none cursor-pointer group text-left py-1"
            aria-label="HeritageX Home"
          >
            <img
              alt="HeritageX Logo"
              className="h-9 sm:h-10 w-auto max-w-[165px] sm:max-w-[190px] object-contain transition-opacity group-hover:opacity-90"
              src={HERITAGE_LOGO}
            />
          </button>
        </div>

        {/* Center: Clean Editorial Typography Navigation (Desktop) */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2 h-full">
          {navLinks.map((link) => {
            const isActive = currentTab === link.id && !selectedState;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`relative h-full px-3 text-[13px] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'text-[#9f3c16] dark:text-[#ff8b66] font-semibold'
                    : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f7efe9] font-medium'
                }`}
              >
                {link.icon && (
                  <Sparkles className={`w-3.5 h-3.5 ${isActive ? 'text-[#9f3c16] dark:text-[#ff8b66]' : 'text-[#8b4c00] dark:text-[#ffb778]'}`} />
                )}
                <span>{link.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-[#9f3c16] dark:bg-[#ff8b66] rounded-t-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Streamlined Utility Cluster */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          
          {/* Quick Search Trigger */}
          <button
            onClick={openSearch}
            className="h-9 flex items-center gap-2.5 pl-3 pr-2.5 rounded-lg bg-[#f3ede7]/70 dark:bg-[#201815] hover:bg-[#ede7e2] dark:hover:bg-[#2b211c] text-[#57423b] dark:text-[#d6c6be] border border-[#dec0b7]/40 dark:border-[#43352f]/60 transition-colors cursor-pointer"
            type="button"
            title="Search archives (Cmd+K)"
            aria-label="Open search dialog"
          >
            <Search className="w-3.5 h-3.5 text-[#9f3c16] dark:text-[#ff8b66]" />
            <span className="text-[12px] text-[#8a726a] dark:text-[#beada4] hidden xl:inline">Search archives...</span>
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#fff8f3] dark:bg-[#2b211c] text-[#8a726a] dark:text-[#beada4] border border-[#dec0b7]/40 dark:border-[#43352f]/50">
              ⌘K
            </kbd>
          </button>

          {/* Language Selector */}
          <div className="relative" ref={langMenuRef}>
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="h-9 flex items-center gap-1.5 px-2.5 rounded-lg bg-[#f3ede7]/70 dark:bg-[#201815] hover:bg-[#ede7e2] dark:hover:bg-[#2b211c] text-[#1d1b18] dark:text-[#f7efe9] border border-[#dec0b7]/40 dark:border-[#43352f]/60 text-[11px] font-semibold transition-colors cursor-pointer"
              type="button"
              title="Change Language"
              aria-label="Select language"
            >
              <Languages className="w-3.5 h-3.5 text-[#8b4c00] dark:text-[#ffb778]" />
              <span className="font-bold uppercase tracking-wider">{currentLang}</span>
              <ChevronDown className={`w-3 h-3 text-[#8a726a] transition-transform ${langMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-[#fff8f3] dark:bg-[#1b1513] border border-[#dec0b7]/80 dark:border-[#43352f] rounded-xl shadow-lg py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3.5 py-1.5 text-[10px] uppercase font-bold tracking-wider text-[#8b4c00] dark:text-[#ffb778] border-b border-[#dec0b7]/30 dark:border-[#43352f]/40 flex items-center justify-between">
                  <span>{t('header.selectLanguage')}</span>
                  <span className="text-[9px] text-[#8a726a] font-normal">{SUPPORTED_LANGUAGES.length}</span>
                </div>
                <div className="py-1">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const isSelected = currentLang === lang.code;
                    return (
                      <button
                        key={lang.code}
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
                            <span className="text-[10px] font-normal text-[#57423b] dark:text-[#d6c6be]">({lang.label})</span>
                          </span>
                          <span className="text-[9px] text-[#8a726a] dark:text-[#a8978e]">{lang.script} script</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#9f3c16] dark:text-[#ff8b66] stroke-[2.5]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#f3ede7]/70 dark:bg-[#201815] hover:bg-[#ede7e2] dark:hover:bg-[#2b211c] text-[#57423b] dark:text-[#d6c6be] border border-[#dec0b7]/40 dark:border-[#43352f]/60 transition-colors cursor-pointer"
            title={resolvedTheme === 'dark' ? t('theme.toggleLight') : t('theme.toggleDark')}
            aria-label="Toggle display theme"
          >
            {resolvedTheme === 'dark' ? (
              <Moon className="w-4 h-4 text-amber-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-700" />
            )}
          </button>

          {/* Saved Wishlist */}
          <button
            onClick={openWishlist}
            aria-label="Saved Wishlist"
            title={t('header.wishlist')}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f7efe9] hover:bg-[#f3ede7] dark:hover:bg-[#281f1a] transition-colors cursor-pointer"
          >
            <Heart className="w-4 h-4" />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 flex items-center justify-center min-w-[14px] h-3.5 px-1 rounded-full bg-[#a53934] text-white text-[9px] font-bold leading-none">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Artisan Cart */}
          <button
            onClick={openCart}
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

          {/* User Profile Avatar Popover or Sign In Button */}
          {isAuthenticated && user ? (
            <div className="relative flex items-center pl-1" ref={profileRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                aria-label="User Profile Menu"
                className="relative flex items-center p-0.5 rounded-full hover:ring-2 hover:ring-[#9f3c16]/30 transition-all cursor-pointer"
              >
                <img
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-[#dec0b7] dark:border-[#43352f]"
                  src={user.avatar}
                />
                <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-600 ring-2 ring-[#fff8f3] dark:ring-[#140f0c]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-11 w-64 bg-[#fff8f3] dark:bg-[#1b1513] border border-[#dec0b7]/80 dark:border-[#43352f] rounded-xl shadow-lg p-4 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#dec0b7]/40 dark:border-[#43352f]/40">
                    <img
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover border border-[#9f3c16]/30"
                      src={user.avatar}
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="font-serif text-[14px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
                        {user.name}
                      </span>
                      <span className="text-[11px] text-[#9f3c16] dark:text-[#ff8b66] font-medium truncate">
                        {user.role}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-col gap-1.5 text-[11px] text-[#57423b] dark:text-[#d6c6be]">
                    <div className="flex items-center justify-between">
                      <span>Fellowship</span>
                      <span className="font-semibold text-[#1d1b18] dark:text-[#f6efe9] flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-600" /> {user.badge}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Registry ID</span>
                      <span className="font-mono text-[10px] text-[#8a726a] dark:text-[#a8978e]">{user.registryNumber}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-col gap-1">
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        setCurrentTab('login');
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-[#9f3c16] dark:text-[#ff8b66] hover:bg-[#f3ede7] dark:hover:bg-[#281f1a] transition-colors cursor-pointer flex items-center justify-between"
                    >
                      <span>Scholar Passport</span>
                      <span>→</span>
                    </button>
                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#8a726a] dark:text-[#beada4] hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setCurrentTab('login')}
              className="h-9 flex items-center gap-1.5 px-3.5 rounded-lg bg-[#9f3c16] text-white text-[12px] font-semibold hover:bg-[#bf542c] transition-colors cursor-pointer ml-1"
              title="Scholar Sign In / Register"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#201815] cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#fff8f3] dark:bg-[#1a1412] border-b border-[#dec0b7] dark:border-[#43352f] px-5 py-4 flex flex-col gap-1.5 shadow-lg animate-in slide-in-from-top duration-200 max-h-[85vh] overflow-y-auto">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              openSearch();
            }}
            className="w-full text-left px-3.5 py-2.5 rounded-lg bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/50 dark:border-[#43352f]/60 text-[#57423b] dark:text-[#d6c6be] flex items-center justify-between cursor-pointer mb-2"
          >
            <div className="flex items-center gap-2.5">
              <Search className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
              <span className="text-[13px] font-medium text-[#1d1b18] dark:text-[#f6efe9]">
                {t('header.searchPlaceholder')}
              </span>
            </div>
            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#ede7e2] dark:bg-[#2e231e] text-[#8a726a] dark:text-[#beada4]">
              ⌘K
            </kbd>
          </button>

          {navLinks.map((link) => {
            const isActive = currentTab === link.id && !selectedState;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`text-left px-3.5 py-2.5 rounded-lg text-[13px] font-medium transition-colors flex items-center justify-between cursor-pointer ${
                  isActive
                    ? 'bg-[#f3ede7] dark:bg-[#2c211c] text-[#9f3c16] dark:text-[#ff8b66] font-semibold'
                    : 'text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#221a16]'
                }`}
              >
                <span>{link.label}</span>
                {link.icon && <Sparkles className="w-3.5 h-3.5 text-[#8b4c00] dark:text-[#ffb778]" />}
              </button>
            );
          })}

          <div className="pt-2 mt-1 border-t border-[#dec0b7]/40 dark:border-[#43352f]/40">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setCurrentTab('login');
              }}
              className="w-full text-left px-3.5 py-2.5 rounded-lg bg-[#f5ede7] dark:bg-[#201815] text-[13px] font-semibold text-[#8b4c00] dark:text-[#ffb778] flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
                <span>{isAuthenticated && user ? `Scholar ID: ${user.name}` : 'Scholar Sign In & Credentials'}</span>
              </div>
              <span className="text-[11px] font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                {isAuthenticated ? 'Passport →' : 'Enter →'}
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
