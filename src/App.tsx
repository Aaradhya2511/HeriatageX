/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header.tsx';
import { BreadcrumbNav } from './components/BreadcrumbNav.tsx';
import { ExploreMapScreen } from './components/ExploreMapScreen.tsx';
import { StateDetailView } from './components/StateDetailView.tsx';
import { HeritageHistoryScreen } from './components/HeritageHistoryScreen.tsx';
import { LivingCultureScreen } from './components/LivingCultureScreen.tsx';
import { TourismScreen } from './components/TourismScreen.tsx';
import { ShopMarketplaceScreen } from './components/ShopMarketplaceScreen.tsx';
import { HeritageQuizScreen } from './components/HeritageQuizScreen.tsx';
import { LoginPage } from './components/LoginPage.tsx';
import { Footer } from './components/Footer.tsx';
import { AIModal } from './components/AIModal.tsx';
import { SearchModal } from './components/SearchModal.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { WishlistDrawer } from './components/WishlistDrawer.tsx';
import { GICraftItem } from './types.ts';
import { useLanguage } from './context/LanguageContext.tsx';
import { useUserData } from './context/UserDataContext.tsx';
import { Sparkles } from 'lucide-react';
import { ScrollProgressBar, ScrollToTopButton, ScrollReveal } from './components/ScrollAnimations.tsx';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { t } = useLanguage();
  const [currentTab, setCurrentTab] = useState<string>('explore-map');
  const [selectedStateForView, setSelectedStateForView] = useState<string | null>(null);
  const [selectedMonument, setSelectedMonument] = useState<string | null>(null);
  const [shopInitialState, setShopInitialState] = useState<string | null>(null);
  const [explorerState, setExplorerState] = useState<string | null>(null);
  const [explorerMonumentId, setExplorerMonumentId] = useState<string | null>(null);
  const [resetOobCode, setResetOobCode] = useState<string | null>(null);
  const [verifyOobCode, setVerifyOobCode] = useState<string | null>(null);
  const [authEntryMode, setAuthEntryMode] = useState<'signin' | 'signup' | 'forgot'>('signin');

  // Detect Firebase Auth password reset / email verification links or deep-linked URLs
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const oobCode = params.get('oobCode');
    const tab = params.get('tab');
    const urlState = params.get('state');
    const urlMonument = params.get('monument');

    if (mode === 'resetPassword' && oobCode) {
      setResetOobCode(oobCode);
      setSelectedStateForView(null);
      setSelectedMonument(null);
      setCurrentTab('login');
    } else if (mode === 'verifyEmail' && oobCode) {
      setVerifyOobCode(oobCode);
      setSelectedStateForView(null);
      setSelectedMonument(null);
      setCurrentTab('login');
    } else if (tab === 'login' || tab === 'register' || tab === 'signup') {
      setSelectedStateForView(null);
      setSelectedMonument(null);
      setAuthEntryMode(tab === 'register' || tab === 'signup' ? 'signup' : 'signin');
      setCurrentTab('login');
      params.delete('tab');
      const cleaned = params.toString();
      const nextUrl = `${window.location.pathname}${cleaned ? `?${cleaned}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
    } else if (tab === 'heritage-and-history' || urlState || urlMonument) {
      setSelectedStateForView(null);
      setSelectedMonument(null);
      setCurrentTab('heritage-and-history');
      if (urlState) setExplorerState(urlState);
      if (urlMonument) setExplorerMonumentId(urlMonument);
    }
  }, []);

  const syncExplorerUrl = (stateName: string, monumentId: string | null) => {
    setExplorerState(stateName);
    setExplorerMonumentId(monumentId);
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    params.set('tab', 'heritage-and-history');
    params.set('state', stateName);
    if (monumentId) {
      params.set('monument', monumentId);
    } else {
      params.delete('monument');
    }
    const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState({}, '', nextUrl);
  };

  const clearOobParamsFromUrl = () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.delete('mode');
      params.delete('oobCode');
      params.delete('apiKey');
      params.delete('lang');
      params.delete('continueUrl');
      const cleaned = params.toString();
      const nextUrl = `${window.location.pathname}${cleaned ? `?${cleaned}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
    }
  };

  const handleClearResetCode = () => {
    setResetOobCode(null);
    clearOobParamsFromUrl();
  };

  const handleClearVerifyCode = () => {
    setVerifyOobCode(null);
    clearOobParamsFromUrl();
  };

  const {
    cartCount,
    wishlist,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useUserData();

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchModalQuery, setSearchModalQuery] = useState('');
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiModalPrompt, setAiModalPrompt] = useState<string>('');

  const handleOpenAIModal = (prompt?: string) => {
    if (prompt) setAiModalPrompt(prompt);
    setAiModalOpen(true);
  };

  const handleOpenSearch = (initialQuery?: string) => {
    setSearchModalQuery(initialQuery || '');
    setAiModalOpen(false);
    setSearchModalOpen(true);
  };

  // Global Keyboard Shortcut Listener for Search (Cmd+K / Ctrl+K) and AI Chat Modal (Cmd+J / Ctrl+J)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;
      if (!isCmdOrCtrl) return;

      const key = e.key.toLowerCase();

      // Open / Toggle Search Modal: Cmd+K or Ctrl+K
      if (key === 'k' || e.code === 'KeyK') {
        e.preventDefault();
        setSearchModalOpen(prev => {
          const next = !prev;
          if (next) {
            setAiModalOpen(false);
            setAiModalPrompt('');
          }
          return next;
        });
      }

      // Toggle AI Chat Modal: Cmd+J or Ctrl+J
      if (key === 'j' || e.code === 'KeyJ') {
        e.preventDefault();
        setAiModalOpen(prev => {
          const next = !prev;
          if (!next) {
            setAiModalPrompt('');
          } else {
            setSearchModalOpen(false);
          }
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleToggleWishlist = (itemTitle: string) => {
    void toggleWishlist(itemTitle);
  };

  const handleAddToCart = (item: GICraftItem) => {
    void addToCart(item);
  };

  const handleNavClick = (tabId: string) => {
    setSelectedStateForView(null);
    setSelectedMonument(null);
    if (tabId === 'login') {
      setAuthEntryMode('signin');
    }
    setCurrentTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToAuth = (mode: 'signin' | 'signup' | 'forgot' = 'signin') => {
    setSelectedStateForView(null);
    setSelectedMonument(null);
    setAuthEntryMode(mode);
    setCurrentTab('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectState = (stateName: string, monumentName?: string | null) => {
    setSelectedStateForView(stateName);
    setSelectedMonument(monumentName || null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#fff8f3] dark:bg-[#120f0d] text-[#1d1b18] dark:text-[#f4eee9] flex flex-col font-sans selection:bg-[#ffdbcf] selection:text-[#390c00] transition-colors duration-200">
      {/* Top Fixed Header - Constant across all views */}
      <Header
        currentTab={selectedStateForView ? '' : currentTab}
        setCurrentTab={handleNavClick}
        onNavigateToAuth={handleNavigateToAuth}
        openSearch={() => handleOpenSearch('')}
        openWishlist={() => setWishlistDrawerOpen(true)}
        openCart={() => setCartDrawerOpen(true)}
        openAIModal={() => handleOpenAIModal()}
        wishlistCount={wishlist.length}
        cartCount={cartCount}
        selectedState={selectedStateForView}
        onClearSelectedState={() => {
          setSelectedStateForView(null);
          setSelectedMonument(null);
        }}
        onSelectState={(name) => handleSelectState(name)}
      />

      {/* Dynamic Breadcrumb Navigation Bar (Fixed below main Header) */}
      <BreadcrumbNav
        currentTab={currentTab}
        selectedState={selectedStateForView}
        selectedSubItem={selectedMonument}
        onNavigateHome={() => {
          setSelectedStateForView(null);
          setSelectedMonument(null);
          setCurrentTab('explore-map');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateTab={(tabId) => {
          setSelectedStateForView(null);
          setSelectedMonument(null);
          setCurrentTab(tabId);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateState={(stateName) => {
          setSelectedStateForView(stateName);
          setSelectedMonument(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onClearSubItem={() => {
          setSelectedMonument(null);
        }}
        onBackStep={() => {
          if (selectedMonument) {
            setSelectedMonument(null);
          } else if (selectedStateForView) {
            setSelectedStateForView(null);
          } else if (currentTab !== 'explore-map') {
            setCurrentTab('explore-map');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectState={(name) => handleSelectState(name)}
      />

      {/* Global Top Scroll Progress Bar */}
      <ScrollProgressBar
        topOffset={
          Boolean(selectedStateForView || (currentTab && currentTab !== 'explore-map'))
            ? 'top-[100px] lg:top-[132px] xl:top-[100px]'
            : 'top-16 lg:top-24 xl:top-16'
        }
      />

      {/* Main Content Area - padded to accommodate fixed Header (64px / 96px on lg) + optional 36px BreadcrumbNav */}
      <main
        className={`w-full ${
          Boolean(selectedStateForView || (currentTab && currentTab !== 'explore-map'))
            ? 'pt-[100px] lg:pt-[132px] xl:pt-[100px]'
            : 'pt-16 lg:pt-24 xl:pt-16'
        } flex-1 bg-[#fff8f3] dark:bg-[#120f0d] transition-colors duration-200`}
      >
        <motion.div
          key={selectedStateForView || currentTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="w-full"
        >
          {/* If a state is clicked, show all about that state only */}
          {selectedStateForView ? (
            <StateDetailView
              stateName={selectedStateForView}
              selectedMonument={selectedMonument}
              onSelectMonument={(monument) => setSelectedMonument(monument)}
              onBackToMap={() => {
                setSelectedStateForView(null);
                setSelectedMonument(null);
              }}
              onOpenAIModal={handleOpenAIModal}
              onSelectState={(name) => handleSelectState(name)}
              onNavigateToTab={handleNavClick}
              onOpenMarketplaceForState={(state) => {
                setShopInitialState(state);
                setSelectedStateForView(null);
                setSelectedMonument(null);
                setCurrentTab('shop-marketplace');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenHeritageExplorer={(state) => {
                setSelectedStateForView(null);
                setSelectedMonument(null);
                setCurrentTab('heritage-and-history');
                syncExplorerUrl(state, null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onToggleWishlist={handleToggleWishlist}
              isWishlisted={isWishlisted}
            />
          ) : (
            <>
              {currentTab === 'explore-map' && (
                <ExploreMapScreen
                  onOpenStateDossier={(state, monument) => handleSelectState(state, monument)}
                  onOpenAIModal={handleOpenAIModal}
                  onNavigateToTab={handleNavClick}
                  onToggleWishlist={handleToggleWishlist}
                  isWishlisted={isWishlisted}
                  onOpenSearch={(q) => handleOpenSearch(q)}
                />
              )}

              {currentTab === 'heritage-and-history' && (
                <HeritageHistoryScreen
                  initialState={explorerState}
                  initialMonumentId={explorerMonumentId}
                  onRouteChange={syncExplorerUrl}
                  onOpenAIModal={handleOpenAIModal}
                />
              )}

              {currentTab === 'living-culture' && (
                <LivingCultureScreen onOpenAIModal={handleOpenAIModal} />
              )}

              {currentTab === 'tourism' && (
                <TourismScreen onOpenAIModal={handleOpenAIModal} onNavigateToAuth={handleNavigateToAuth} />
              )}

              {currentTab === 'shop-marketplace' && (
                <ShopMarketplaceScreen
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                  isWishlisted={isWishlisted}
                  selectedState={shopInitialState}
                />
              )}

              {currentTab === 'heritage-quiz' && (
                <HeritageQuizScreen onOpenAIModal={handleOpenAIModal} onNavigateToAuth={handleNavigateToAuth} />
              )}

              {currentTab === 'ai-assistant' && (
                <div className="w-full max-w-4xl mx-auto px-5 py-12">
                  <ScrollReveal className="p-8 rounded-2xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7] dark:border-[#43352f] text-center flex flex-col items-center gap-4 shadow-sm">
                    <div className="w-16 h-16 rounded-full bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#9f3c16] dark:text-[#ff8b66] flex items-center justify-center">
                      <Sparkles className="w-8 h-8" />
                    </div>
                    <h2 className="font-serif text-[28px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                      HeritageX Archival Scholar AI
                    </h2>
                    <p className="text-[15px] text-[#57423b] dark:text-[#d6c6be] max-w-lg leading-relaxed">
                      Our archival neural engine is ready to assist you with ASI excavation records, Brahmi epigraphica, temple treatises, and GI craft certification.
                    </p>
                    <button
                      onClick={() => setAiModalOpen(true)}
                      className="mt-2 px-6 py-3 rounded-lg bg-[#9f3c16] text-white text-[14px] font-bold hover:bg-[#bf542c] transition-all shadow-md cursor-pointer"
                    >
                      Launch Scholar Dialogue Console
                    </button>
                  </ScrollReveal>
                </div>
              )}

              {currentTab === 'login' && (
                <LoginPage
                  onNavigateToTab={handleNavClick}
                  onLoginSuccess={() => handleNavClick('explore-map')}
                  initialMode={authEntryMode}
                  resetOobCode={resetOobCode}
                  verifyOobCode={verifyOobCode}
                  onClearResetCode={handleClearResetCode}
                  onClearVerifyCode={handleClearVerifyCode}
                />
              )}
            </>
          )}
        </motion.div>
      </main>

      {/* Floating Animated Scroll To Top Button with Circular Progress Ring */}
      <ScrollToTopButton />

      {/* Floating Bottom-Right Heritage AI Launcher Widget */}
      <aside className="fixed bottom-6 right-4 sm:right-6 z-[1040]">
        <button
          type="button"
          onClick={() => handleOpenAIModal()}
          title="Open Heritage Scholar AI Console (Cmd+J or Ctrl+J)"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#9f3c16] hover:bg-[#bf542c] text-white shadow-lg transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#ffdcc1]" />
          <span className="text-[13px] font-semibold tracking-wide">
            {t('header.aiScholar')}
          </span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-black/20 text-[#ffdcc1] text-[10px] font-semibold ml-0.5">
            ⌘J
          </kbd>
        </button>
      </aside>

      {/* Global Modals & Drawers */}
      <AIModal
        isOpen={aiModalOpen}
        onClose={() => {
          setAiModalOpen(false);
          setAiModalPrompt('');
        }}
        initialPrompt={aiModalPrompt}
        activeContext={{
          currentTab: selectedStateForView ? 'state-detail' : currentTab,
          stateName: selectedStateForView,
          monumentName: selectedMonument,
        }}
      />

      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => {
          setSearchModalOpen(false);
          setSearchModalQuery('');
        }}
        onSelectState={(state, monument) => {
          handleSelectState(state, monument);
        }}
        onSelectTab={handleNavClick}
        onOpenAIModal={(prompt) => handleOpenAIModal(prompt)}
        initialQuery={searchModalQuery}
      />

      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        onNavigateToTab={handleNavClick}
        onNavigateToAuth={handleNavigateToAuth}
      />

      <WishlistDrawer
        isOpen={wishlistDrawerOpen}
        onClose={() => setWishlistDrawerOpen(false)}
        onNavigateToTab={handleNavClick}
        onNavigateToAuth={handleNavigateToAuth}
      />

      {/* Complete Footer */}
      <Footer
        onNavigateToTab={handleNavClick}
        onOpenStateDossier={(state) => {
          handleSelectState(state);
        }}
      />
    </div>
  );
}
