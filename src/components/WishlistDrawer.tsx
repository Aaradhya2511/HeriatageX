import React from 'react';
import { X, Heart, Trash2, ArrowRight, Loader2, AlertCircle, KeyRound, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useUserData } from '../context/UserDataContext.tsx';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab: (tabId: string) => void;
  onNavigateToAuth?: (mode?: 'signin' | 'signup' | 'forgot') => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateToTab,
  onNavigateToAuth,
}) => {
  const { isAuthenticated } = useAuth();
  const { wishlistItems, wishlistLoading, wishlistError, toggleWishlist } = useUserData();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[1200] flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#fff8f3] dark:bg-[#1a1412] h-full shadow-2xl border-l border-[#dec0b7] dark:border-[#43352f] flex flex-col p-6 animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#dec0b7]/40 dark:border-[#43352f]/50 pb-4">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#a53934]" />
            <h3 className="font-serif text-[20px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
              Saved Wishlist ({wishlistItems.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Wishlist Drawer"
            className="p-1 rounded text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2a201b] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isAuthenticated && (
          <div className="mt-3 p-3 rounded-xl bg-[#f3ede7] dark:bg-[#221a16] border border-[#dec0b7]/60 dark:border-[#43352f] text-[11px] text-[#57423b] dark:text-[#d6c6be] flex flex-col gap-2">
            <span>Saved locally. Sign in or create an account to sync your wishlist to Cloud Firestore.</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onNavigateToAuth) onNavigateToAuth('signin');
                  else onNavigateToTab('login');
                }}
                className="px-2.5 py-1 rounded bg-[#9f3c16] text-white font-bold shrink-0 cursor-pointer flex items-center gap-1"
              >
                <KeyRound className="w-3 h-3" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onNavigateToAuth) onNavigateToAuth('signup');
                  else onNavigateToTab('login');
                }}
                className="px-2.5 py-1 rounded border border-[#dec0b7] dark:border-[#43352f] bg-white dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] font-bold shrink-0 cursor-pointer flex items-center gap-1"
              >
                <UserPlus className="w-3 h-3" />
                <span>Create Account</span>
              </button>
            </div>
          </div>
        )}

        {wishlistError && (
          <div className="mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-200 text-[12px] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{wishlistError}</span>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-3">
          {wishlistLoading ? (
            <div className="py-16 flex flex-col items-center gap-2 text-[#8a726a]">
              <Loader2 className="w-6 h-6 animate-spin text-[#9f3c16]" />
              <span className="text-[13px]">Syncing wishlist from Cloud Firestore...</span>
            </div>
          ) : wishlistItems.length === 0 ? (
            <div className="text-center py-16 text-[#57423b] dark:text-[#d6c6be] flex flex-col items-center gap-3">
              <Heart className="w-12 h-12 text-[#dec0b7] dark:text-[#57423b]" />
              <p className="text-[14px]">Your wishlist is currently empty.</p>
              <p className="text-[12px] text-[#8a726a] dark:text-[#a8978e]">
                Save your favorite monuments and authentic crafts while browsing.
              </p>
            </div>
          ) : (
            wishlistItems.map((item) => (
              <div
                key={item.itemId}
                className="p-3.5 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-2.5 h-2.5 rounded-full bg-[#9f3c16] shrink-0" />
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="font-serif text-[14px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
                      {item.title}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-[#8b4c00] dark:text-[#ffb778] font-semibold">
                      {item.itemType}
                      {item.state ? ` · ${item.state}` : ''}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateToTab(item.itemType === 'craft' ? 'shop-marketplace' : 'explore-map');
                    }}
                    className="p-1.5 rounded text-[#9f3c16] dark:text-[#ff8b66] hover:bg-[#ede7e2] dark:hover:bg-[#2f241f] cursor-pointer"
                    title="View item"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => void toggleWishlist(item.title)}
                    className="p-1.5 rounded text-[#8a726a] hover:text-rose-600 hover:bg-[#ede7e2] dark:hover:bg-[#2f241f] cursor-pointer"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {wishlistItems.length > 0 && (
          <div className="border-t border-[#dec0b7]/40 dark:border-[#43352f]/50 pt-4">
            <button
              onClick={() => {
                onClose();
                onNavigateToTab('shop-marketplace');
              }}
              className="w-full py-2.5 rounded-lg bg-[#9f3c16] text-white text-[13px] font-bold hover:bg-[#bf542c] transition-colors cursor-pointer text-center"
            >
              Browse GI Marketplace
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
