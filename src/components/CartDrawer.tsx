import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  ShieldCheck,
  CheckCircle2,
  ShoppingBag,
  Plus,
  Minus,
  Loader2,
  AlertCircle,
  Package,
  CreditCard,
  Smartphone,
  Building2,
  ArrowLeft,
  KeyRound,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useUserData } from '../context/UserDataContext.tsx';
import { formatFirestoreDate } from '../services/firestoreService.ts';
import type { DemoOrderRecord, DemoPaymentMethod } from '../types.ts';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab?: (tabId: string) => void;
  onNavigateToAuth?: (mode?: 'signin' | 'signup' | 'forgot') => void;
}

type DrawerTab = 'cart' | 'orders';
type CheckoutStep = 'review' | 'details' | 'receipt';

const PAYMENT_OPTIONS: Array<{
  id: DemoPaymentMethod;
  label: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'DEMO_UPI',
    label: 'Demo UPI',
    desc: 'Simulated instant confirmation (no real transfer)',
    icon: Smartphone,
  },
  {
    id: 'DEMO_CARD',
    label: 'Demo Card',
    desc: 'Simulated card approval (no card number needed)',
    icon: CreditCard,
  },
  {
    id: 'DEMO_NETBANKING',
    label: 'Demo Net Banking',
    desc: 'Simulated bank settlement (test mode)',
    icon: Building2,
  },
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateToTab,
  onNavigateToAuth,
}) => {
  const { user, authReady, isAuthenticated } = useAuth();
  const {
    cartItems,
    cartCount,
    cartLoading,
    cartError,
    updateCartQuantity,
    removeFromCart,
    orders,
    ordersLoading,
    ordersError,
    refreshOrders,
    placeDemoOrder,
  } = useUserData();

  const [activeTab, setActiveTab] = useState<DrawerTab>('cart');
  const [step, setStep] = useState<CheckoutStep>('review');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [latestOrder, setLatestOrder] = useState<DemoOrderRecord | null>(null);

  // Demo checkout form fields (no real card/bank credentials collected)
  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('Pune');
  const [stateName, setStateName] = useState('Maharashtra');
  const [postalCode, setPostalCode] = useState('411001');
  const [paymentMethod, setPaymentMethod] = useState<DemoPaymentMethod>('DEMO_UPI');

  // Reset user-bound checkout state synchronously whenever account changes or signs out
  useEffect(() => {
    setLatestOrder(null);
    setCheckoutError(null);
    setStep('review');
    setFullName(user?.displayName || user?.name || '');
  }, [user?.id, user?.displayName, user?.name]);

  useEffect(() => {
    if (isOpen && activeTab === 'orders' && authReady && isAuthenticated) {
      void refreshOrders();
    }
  }, [isOpen, activeTab, authReady, isAuthenticated, refreshOrders]);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const artisanShare = Math.round(subtotal * 0.85);
  const preservationFund = subtotal - artisanShare;

  const handleClose = () => {
    setCheckoutError(null);
    if (step === 'receipt') {
      setStep('review');
      setLatestOrder(null);
    }
    onClose();
  };

  const handlePlaceDemoOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (!isAuthenticated) {
      setCheckoutError('Please sign in first to save your demo order to Cloud Firestore.');
      return;
    }
    if (!fullName.trim() || !city.trim() || !stateName.trim() || !postalCode.trim()) {
      setCheckoutError('Please fill in all demo delivery fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await placeDemoOrder({
        paymentMethod,
        shippingAddress: {
          fullName: fullName.trim(),
          city: city.trim(),
          state: stateName.trim(),
          postalCode: postalCode.trim(),
          country: 'India',
        },
      });
      if (res.success && res.data) {
        setLatestOrder(res.data);
        setStep('receipt');
      } else {
        setCheckoutError(res.error || 'Could not complete demo order.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1200] flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-[#fff8f3] dark:bg-[#1a1412] h-full shadow-2xl border-l border-[#dec0b7] dark:border-[#43352f] flex flex-col p-6 animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#dec0b7]/40 dark:border-[#43352f]/50 pb-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#9f3c16] dark:text-[#ff8b66]" />
            <h3 className="font-serif text-[20px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
              GI Artisan Cart ({cartCount})
            </h3>
          </div>
          <button
            onClick={handleClose}
            aria-label="Close Cart Drawer"
            className="p-1 rounded text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2a201b] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart / Orders Tabs */}
        <div className="grid grid-cols-2 gap-1 bg-[#f3ede7] dark:bg-[#221a16] p-1 rounded-xl border border-[#dec0b7]/40 dark:border-[#43352f]/60 mt-4">
          <button
            type="button"
            onClick={() => {
              setActiveTab('cart');
              if (step === 'receipt') setStep('review');
            }}
            className={`py-1.5 rounded-lg text-[12px] font-bold transition-colors cursor-pointer ${
              activeTab === 'cart'
                ? 'bg-[#9f3c16] text-white'
                : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18]'
            }`}
          >
            Cart ({cartCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`py-1.5 rounded-lg text-[12px] font-bold transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#9f3c16] text-white'
                : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18]'
            }`}
          >
            Demo Orders ({orders.length})
          </button>
        </div>

        {/* Error Notices */}
        {(cartError || checkoutError) && activeTab === 'cart' && (
          <div className="mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-200 text-[12px] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{checkoutError || cartError}</span>
          </div>
        )}

        {/* TAB 1: CART & DEMO CHECKOUT */}
        {activeTab === 'cart' && (
          <>
            {step === 'receipt' && latestOrder ? (
              <div className="flex-1 overflow-y-auto flex flex-col items-center justify-center text-center gap-4 py-6">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-1">
                    Demo Order — No Real Charge
                  </span>
                  <h4 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                    Order Saved in Cloud Database
                  </h4>
                </div>
                <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed max-w-xs">
                  Your simulated payment of <strong>₹{latestOrder.totalAmount.toLocaleString('en-IN')}</strong> succeeded in demo mode and was saved to your HeritageX order history.
                </p>
                <div className="p-3.5 bg-[#f9f2ed] dark:bg-[#221a16] rounded-xl text-[11px] font-mono text-[#1d1b18] dark:text-[#f6efe9] border border-[#dec0b7]/60 dark:border-[#43352f] w-full text-left flex flex-col gap-1">
                  <div>
                    Demo Order ID: <strong>{latestOrder.orderId}</strong>
                  </div>
                  <div>
                    Status: <strong className="text-emerald-700 dark:text-emerald-400">{latestOrder.orderStatus} ({latestOrder.paymentStatus})</strong>
                  </div>
                  <div>
                    Method: <strong>{latestOrder.paymentMethod.replace('DEMO_', 'Demo ')}</strong>
                  </div>
                  <div>
                    Certificate: <strong>{latestOrder.certificateId}</strong>
                  </div>
                  <div>
                    Provenance Ref: <strong>{latestOrder.provenanceRef}</strong>
                  </div>
                  <div>
                    Direct Guild Share: <strong>₹{latestOrder.artisanShare.toLocaleString('en-IN')} (85%)</strong>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 w-full mt-2">
                  <button
                    onClick={() => {
                      setActiveTab('orders');
                      setStep('review');
                    }}
                    className="flex-1 py-2.5 rounded-lg border border-[#dec0b7] dark:border-[#43352f] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-bold hover:bg-[#ede7e2] dark:hover:bg-[#2a201b] transition-colors cursor-pointer"
                  >
                    View Orders
                  </button>
                  <button
                    onClick={handleClose}
                    className="flex-1 py-2.5 rounded-lg bg-[#9f3c16] text-white text-[13px] font-bold hover:bg-[#bf542c] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : step === 'details' ? (
              <form onSubmit={handlePlaceDemoOrder} className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('review');
                      setCheckoutError(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#8b4c00] dark:text-[#ffb778] hover:underline self-start cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Cart Review</span>
                  </button>

                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-800/60 text-[12px] text-amber-900 dark:text-amber-200 leading-relaxed">
                    <strong>DEMO CHECKOUT:</strong> No real payment is processed and no credit card, CVV, or bank credentials are collected.
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8a726a] dark:text-[#beada4]">
                      Demo Delivery Details
                    </span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3 py-2 rounded-lg bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7] dark:border-[#43352f] text-[13px] text-[#1d1b18] dark:text-[#f6efe9]"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className="w-full px-3 py-2 rounded-lg bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7] dark:border-[#43352f] text-[13px] text-[#1d1b18] dark:text-[#f6efe9]"
                      />
                      <input
                        type="text"
                        required
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        placeholder="State"
                        className="w-full px-3 py-2 rounded-lg bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7] dark:border-[#43352f] text-[13px] text-[#1d1b18] dark:text-[#f6efe9]"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="PIN / Postal Code"
                      className="w-full px-3 py-2 rounded-lg bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7] dark:border-[#43352f] text-[13px] text-[#1d1b18] dark:text-[#f6efe9]"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8a726a] dark:text-[#beada4]">
                      Simulated Payment Method
                    </span>
                    {PAYMENT_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const selected = paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#ffdbcf]/60 dark:bg-[#3d1b10] border-[#9f3c16] dark:border-[#ff8b66]'
                              : 'bg-[#f9f2ed] dark:bg-[#221a16] border-[#dec0b7]/50 dark:border-[#43352f]'
                          }`}
                        >
                          <Icon className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0" />
                          <div className="flex flex-col">
                            <span className="text-[13px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                              {opt.label}
                            </span>
                            <span className="text-[11px] text-[#57423b] dark:text-[#d6c6be]">{opt.desc}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-[#dec0b7]/40 dark:border-[#43352f]/50 pt-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between text-[14px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                    <span>Demo Order Total:</span>
                    <span className="font-serif text-[22px] text-[#9f3c16] dark:text-[#ff8b66]">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting || cartItems.length === 0}
                    className="w-full py-3 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] disabled:opacity-50 text-white text-[14px] font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Recording Demo Order...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-5 h-5" />
                        <span>Complete Demo Order</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <>
                {!isAuthenticated && (
                  <div className="mt-3 p-3 rounded-xl bg-[#f3ede7] dark:bg-[#221a16] border border-[#dec0b7]/60 dark:border-[#43352f] text-[11px] text-[#57423b] dark:text-[#d6c6be] flex flex-col gap-2">
                    <span>Guest cart saved locally. Sign in or create an account for cloud sync &amp; demo checkout.</span>
                    {(onNavigateToAuth || onNavigateToTab) && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            if (onNavigateToAuth) onNavigateToAuth('signin');
                            else onNavigateToTab?.('login');
                          }}
                          className="px-2.5 py-1 rounded bg-[#9f3c16] text-white font-bold shrink-0 cursor-pointer flex items-center gap-1"
                        >
                          <KeyRound className="w-3 h-3" />
                          <span>Sign In</span>
                        </button>
                        {onNavigateToAuth && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigateToAuth('signup');
                            }}
                            className="px-2.5 py-1 rounded border border-[#dec0b7] dark:border-[#43352f] bg-white dark:bg-[#1a1412] text-[#1d1b18] dark:text-[#f6efe9] font-bold shrink-0 cursor-pointer flex items-center gap-1"
                          >
                            <UserPlus className="w-3 h-3" />
                            <span>Create Account</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Items List */}
                <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-4">
                  {cartLoading ? (
                    <div className="py-16 flex flex-col items-center gap-2 text-[#8a726a]">
                      <Loader2 className="w-6 h-6 animate-spin text-[#9f3c16]" />
                      <span className="text-[13px]">Syncing cart from Cloud Firestore...</span>
                    </div>
                  ) : cartItems.length === 0 ? (
                    <div className="text-center py-16 text-[#57423b] dark:text-[#d6c6be] flex flex-col items-center gap-3">
                      <ShoppingBag className="w-12 h-12 text-[#dec0b7] dark:text-[#57423b]" />
                      <p className="text-[14px]">Your cultural collection is empty.</p>
                      <p className="text-[12px] text-[#8a726a] dark:text-[#a8978e]">
                        Browse certified GI weaves, pottery, and tribal crafts.
                      </p>
                    </div>
                  ) : (
                    cartItems.map((item) => (
                      <div
                        key={item.productId}
                        className="p-3.5 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f] flex gap-3 items-center"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 rounded-lg object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-serif text-[14px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
                            {item.name}
                          </h5>
                          <p className="text-[11px] text-[#8b4c00] dark:text-[#ffb778] truncate">
                            {item.cooperative}
                          </p>
                          <p className="text-[13px] font-bold text-[#9f3c16] dark:text-[#ff8b66] mt-0.5">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </p>

                          {/* Quantity Controls */}
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              onClick={() => void updateCartQuantity(item.productId, -1)}
                              className="w-6 h-6 rounded bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7] dark:border-[#43352f] flex items-center justify-center text-[12px] font-bold hover:bg-[#ede7e2] cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-[12px] font-bold px-1.5 text-[#1d1b18] dark:text-[#f6efe9]">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => void updateCartQuantity(item.productId, 1)}
                              className="w-6 h-6 rounded bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7] dark:border-[#43352f] flex items-center justify-center text-[12px] font-bold hover:bg-[#ede7e2] cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <button
                          onClick={() => void removeFromCart(item.productId)}
                          className="p-1.5 rounded text-[#8a726a] hover:text-rose-600 hover:bg-[#ede7e2] dark:hover:bg-[#2f241f] transition-colors cursor-pointer self-start"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Fair-Trade Financial Breakdown */}
                {cartItems.length > 0 && (
                  <div className="border-t border-[#dec0b7]/40 dark:border-[#43352f]/50 pt-4 flex flex-col gap-3">
                    <div className="p-3 rounded-xl bg-[#ede7e2] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f] flex flex-col gap-1.5 text-[12px]">
                      <div className="flex justify-between text-[#57423b] dark:text-[#d6c6be]">
                        <span>Cart Subtotal:</span>
                        <span className="font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                          ₹{subtotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#8b4c00] dark:text-[#ffb778] font-medium">
                        <span>Direct Master Guild Payout (85%):</span>
                        <span>₹{artisanShare.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-[#8a726a] dark:text-[#a8978e]">
                        <span>ASI Epigraphy Restoration Fund (15%):</span>
                        <span>₹{preservationFund.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[16px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                      <span>Total Amount:</span>
                      <span className="font-serif text-[22px] text-[#9f3c16] dark:text-[#ff8b66]">
                        ₹{subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setCheckoutError(null);
                        if (!isAuthenticated) {
                          if (onNavigateToTab) {
                            onClose();
                            onNavigateToTab('login');
                          } else {
                            setCheckoutError('Please sign in to proceed with demo checkout.');
                          }
                          return;
                        }
                        setStep('details');
                      }}
                      className="w-full py-3 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[14px] font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShieldCheck className="w-5 h-5" />
                      <span>{isAuthenticated ? 'Proceed to Demo Checkout' : 'Sign In for Demo Checkout'}</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* TAB 2: DEMO ORDER HISTORY */}
        {activeTab === 'orders' && (
          <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-3">
            {!isAuthenticated ? (
              <div className="text-center py-14 flex flex-col items-center gap-3 text-[#57423b] dark:text-[#d6c6be]">
                <Package className="w-10 h-10 text-[#dec0b7]" />
                <p className="text-[13px]">Sign in or create an account to view your saved demo orders from Cloud Firestore.</p>
                {(onNavigateToAuth || onNavigateToTab) && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        onClose();
                        if (onNavigateToAuth) onNavigateToAuth('signin');
                        else onNavigateToTab?.('login');
                      }}
                      className="px-4 py-2 rounded-lg bg-[#9f3c16] text-white text-[12px] font-bold cursor-pointer"
                    >
                      Sign In
                    </button>
                    {onNavigateToAuth && (
                      <button
                        onClick={() => {
                          onClose();
                          onNavigateToAuth('signup');
                        }}
                        className="px-4 py-2 rounded-lg border border-[#dec0b7] dark:border-[#43352f] text-[#1d1b18] dark:text-[#f6efe9] text-[12px] font-bold cursor-pointer"
                      >
                        Create Account
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : ordersLoading ? (
              <div className="py-16 flex flex-col items-center gap-2 text-[#8a726a]">
                <Loader2 className="w-6 h-6 animate-spin text-[#9f3c16]" />
                <span className="text-[13px]">Loading demo orders...</span>
              </div>
            ) : ordersError ? (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-200 text-[12px]">
                {ordersError}
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-14 flex flex-col items-center gap-3 text-[#57423b] dark:text-[#d6c6be]">
                <Package className="w-10 h-10 text-[#dec0b7]" />
                <p className="text-[14px]">No demo orders yet.</p>
                <p className="text-[12px] text-[#8a726a] dark:text-[#a8978e]">
                  Complete a simulated checkout to record an order in Firestore.
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.orderId}
                  className="p-4 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/50 dark:border-[#43352f] flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                      {order.orderId}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold uppercase">
                      {order.orderStatus}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#57423b] dark:text-[#d6c6be] flex items-center justify-between">
                    <span>{formatFirestoreDate(order.createdAt)}</span>
                    <span className="font-serif text-[16px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#8a726a] dark:text-[#a8978e] flex flex-col gap-0.5 border-t border-[#dec0b7]/30 pt-2">
                    <span>
                      {order.items.length} item(s) · {order.paymentMethod.replace('DEMO_', 'Demo ')}
                    </span>
                    <span className="font-mono text-[10px]">Cert: {order.certificateId}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
