import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { collection, onSnapshot, query, limit } from 'firebase/firestore';
import { db, OperationType, reportFirestoreError, toSafeDocumentId } from '../lib/firebase.ts';
import { useAuth } from './AuthContext.tsx';
import { MARKETPLACE_ITEMS } from '../data/heritageData.ts';
import {
  upsertCartItem,
  updateCartItemQty,
  removeCartItemDoc,
  clearCartDocs,
  addWishlistItemDoc,
  removeWishlistItemDoc,
  makeWishlistItemId,
  createDemoOrderAndClearCart,
  fetchUserOrders,
  saveUserTripDoc,
  deleteUserTripDoc,
  fetchUserSavedTrips,
  saveUserQuizAttemptDoc,
  fetchUserQuizAttempts,
  toMillis,
} from '../services/firestoreService.ts';
import type {
  GICraftItem,
  CartItemRecord,
  WishlistItemRecord,
  DemoOrderRecord,
  DemoPaymentMethod,
  DemoShippingAddress,
  SavedTripRecord,
  QuizAttemptRecord,
} from '../types.ts';

const GUEST_CART_KEY = 'heritagex_guest_cart_v1';
const GUEST_WISHLIST_KEY = 'heritagex_guest_wishlist_v1';

function readGuestCart(): CartItemRecord[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readGuestWishlist(): WishlistItemRecord[] {
  try {
    const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function inferWishlistMeta(title: string): Pick<WishlistItemRecord, 'itemType' | 'state' | 'productId' | 'image'> {
  const craft = MARKETPLACE_ITEMS.find((p) => p.name.toLowerCase() === title.toLowerCase());
  if (craft) {
    return {
      itemType: 'craft',
      state: craft.state,
      productId: craft.id,
      image: craft.image,
    };
  }
  if (title.includes(':') || title.toLowerCase().includes('fort') || title.toLowerCase().includes('cave')) {
    return { itemType: 'monument' };
  }
  return { itemType: 'heritage' };
}

interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

interface UserDataContextType {
  // Cart
  cartItems: CartItemRecord[];
  cartCount: number;
  cartLoading: boolean;
  cartError: string | null;
  addToCart: (item: GICraftItem) => Promise<ActionResult>;
  updateCartQuantity: (productId: string, delta: number) => Promise<ActionResult>;
  removeFromCart: (productId: string) => Promise<ActionResult>;
  clearCart: () => Promise<ActionResult>;

  // Wishlist
  wishlistItems: WishlistItemRecord[];
  wishlist: string[];
  wishlistLoading: boolean;
  wishlistError: string | null;
  toggleWishlist: (title: string) => Promise<ActionResult>;
  isWishlisted: (title: string) => boolean;

  // Demo Orders
  orders: DemoOrderRecord[];
  ordersLoading: boolean;
  ordersError: string | null;
  refreshOrders: () => Promise<void>;
  placeDemoOrder: (params: {
    paymentMethod: DemoPaymentMethod;
    shippingAddress: DemoShippingAddress;
  }) => Promise<ActionResult<DemoOrderRecord>>;

  // Saved Trips
  savedTrips: SavedTripRecord[];
  tripsLoading: boolean;
  tripsError: string | null;
  refreshTrips: () => Promise<void>;
  saveTrip: (
    trip: Omit<SavedTripRecord, 'tripId' | 'userId' | 'createdAt' | 'updatedAt'> & { tripId?: string }
  ) => Promise<ActionResult<SavedTripRecord>>;
  deleteTrip: (tripId: string) => Promise<ActionResult>;

  // Quiz Progress
  quizAttempts: QuizAttemptRecord[];
  quizLoading: boolean;
  quizError: string | null;
  refreshQuizAttempts: () => Promise<void>;
  saveQuizAttempt: (
    attempt: Omit<QuizAttemptRecord, 'attemptId' | 'userId' | 'completedAt'>
  ) => Promise<ActionResult<QuizAttemptRecord>>;
}

const UserDataContext = createContext<UserDataContextType | undefined>(undefined);

export const UserDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { firebaseUser, user, authReady } = useAuth();
  const uid = firebaseUser?.uid ?? null;

  // Cart State
  const [cartItems, setCartItems] = useState<CartItemRecord[]>([]);
  const [cartLoading, setCartLoading] = useState<boolean>(false);
  const [cartError, setCartError] = useState<string | null>(null);

  // Wishlist State
  const [wishlistItems, setWishlistItems] = useState<WishlistItemRecord[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState<boolean>(false);
  const [wishlistError, setWishlistError] = useState<string | null>(null);

  // Orders State
  const [orders, setOrders] = useState<DemoOrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState<boolean>(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  // Saved Trips State
  const [savedTrips, setSavedTrips] = useState<SavedTripRecord[]>([]);
  const [tripsLoading, setTripsLoading] = useState<boolean>(false);
  const [tripsError, setTripsError] = useState<string | null>(null);

  // Quiz Progress State
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptRecord[]>([]);
  const [quizLoading, setQuizLoading] = useState<boolean>(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  // Subscribe to Cart & Wishlist (Firestore when authenticated, localStorage when signed out)
  useEffect(() => {
    if (!authReady) return;

    // Immediately clear previous user's state on logout or account switch so zero stale PII flashes
    setOrders([]);
    setOrdersError(null);
    setSavedTrips([]);
    setTripsError(null);
    setQuizAttempts([]);
    setQuizError(null);

    if (!uid) {
      setCartItems(readGuestCart());
      setCartLoading(false);
      setCartError(null);
      setWishlistItems(readGuestWishlist());
      setWishlistLoading(false);
      setWishlistError(null);
      return;
    }

    setCartItems([]);
    setWishlistItems([]);
    setCartLoading(true);
    setCartError(null);
    setWishlistLoading(true);
    setWishlistError(null);

    const cartPath = `users/${uid}/cart`;
    const cartQuery = query(collection(db, 'users', uid, 'cart'), limit(50));
    const unsubCart = onSnapshot(
      cartQuery,
      (snap) => {
        const docs = snap.docs.map((d) => d.data() as CartItemRecord);
        docs.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
        setCartItems(docs);
        setCartLoading(false);
        setCartError(null);
      },
      (err) => {
        const msg = reportFirestoreError(
          err,
          OperationType.LIST,
          cartPath,
          'Could not load your cart from Cloud Firestore.'
        );
        setCartError(msg);
        setCartLoading(false);
      }
    );

    const wishlistPath = `users/${uid}/wishlist`;
    const wishlistQuery = query(collection(db, 'users', uid, 'wishlist'), limit(100));
    const unsubWishlist = onSnapshot(
      wishlistQuery,
      (snap) => {
        const docs = snap.docs.map((d) => d.data() as WishlistItemRecord);
        docs.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setWishlistItems(docs);
        setWishlistLoading(false);
        setWishlistError(null);
      },
      (err) => {
        const msg = reportFirestoreError(
          err,
          OperationType.LIST,
          wishlistPath,
          'Could not load your wishlist from Cloud Firestore.'
        );
        setWishlistError(msg);
        setWishlistLoading(false);
      }
    );

    return () => {
      unsubCart();
      unsubWishlist();
    };
  }, [authReady, uid]);

  // Persist guest cart/wishlist locally when signed out
  useEffect(() => {
    if (!authReady || uid) return;
    try {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems, authReady, uid]);

  useEffect(() => {
    if (!authReady || uid) return;
    try {
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlistItems));
    } catch {
      // ignore storage errors
    }
  }, [wishlistItems, authReady, uid]);

  // Refresh helpers for on-demand collections (Orders, Trips, Quiz Progress)
  const refreshOrders = useCallback(async () => {
    if (!uid) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const list = await fetchUserOrders(uid);
      setOrders(list);
    } catch (err) {
      setOrdersError(
        reportFirestoreError(err, OperationType.LIST, `users/${uid}/orders`, 'Failed to load demo order history.')
      );
    } finally {
      setOrdersLoading(false);
    }
  }, [uid]);

  const refreshTrips = useCallback(async () => {
    if (!uid) {
      setSavedTrips([]);
      return;
    }
    setTripsLoading(true);
    setTripsError(null);
    try {
      const list = await fetchUserSavedTrips(uid);
      setSavedTrips(list);
    } catch (err) {
      setTripsError(
        reportFirestoreError(err, OperationType.LIST, `users/${uid}/savedTrips`, 'Failed to load saved trips.')
      );
    } finally {
      setTripsLoading(false);
    }
  }, [uid]);

  const refreshQuizAttempts = useCallback(async () => {
    if (!uid) {
      setQuizAttempts([]);
      return;
    }
    setQuizLoading(true);
    setQuizError(null);
    try {
      const list = await fetchUserQuizAttempts(uid);
      setQuizAttempts(list);
    } catch (err) {
      setQuizError(
        reportFirestoreError(
          err,
          OperationType.LIST,
          `users/${uid}/quizProgress`,
          'Failed to load quiz progress.'
        )
      );
    } finally {
      setQuizLoading(false);
    }
  }, [uid]);

  // Load user's orders, trips, and quiz attempts once when signed in
  useEffect(() => {
    if (!authReady || !uid) return;
    refreshOrders();
    refreshTrips();
    refreshQuizAttempts();
  }, [authReady, uid, refreshOrders, refreshTrips, refreshQuizAttempts]);

  // ---------------- CART ACTIONS ----------------

  const addToCart = useCallback(
    async (item: GICraftItem): Promise<ActionResult> => {
      const safeId = toSafeDocumentId(item.id, 'craft');
      const existing = cartItems.find((c) => c.productId === safeId || c.productId === item.id);
      const nextQty = Math.min(99, (existing?.quantity || 0) + 1);
      const prevCart = cartItems;

      const optimistic: CartItemRecord = {
        userId: uid || 'guest',
        productId: safeId,
        name: item.name,
        state: item.state,
        region: item.region,
        category: item.category,
        price: item.price,
        quantity: nextQty,
        artisanName: item.artisanName,
        cooperative: item.cooperative,
        giTagNumber: item.giTagNumber,
        image: item.image,
      };

      setCartError(null);
      setCartItems((curr) => {
        const filtered = curr.filter((c) => c.productId !== safeId);
        return [optimistic, ...filtered];
      });

      if (!uid) {
        return { success: true };
      }

      try {
        await upsertCartItem(uid, item, nextQty);
        return { success: true };
      } catch (err) {
        setCartItems(prevCart);
        const msg = reportFirestoreError(
          err,
          OperationType.WRITE,
          `users/${uid}/cart/${safeId}`,
          'Could not save item to your cloud cart.'
        );
        setCartError(msg);
        return { success: false, error: msg };
      }
    },
    [cartItems, uid]
  );

  const updateCartQuantity = useCallback(
    async (productId: string, delta: number): Promise<ActionResult> => {
      const safeId = toSafeDocumentId(productId, 'craft');
      const existing = cartItems.find((c) => c.productId === safeId || c.productId === productId);
      if (!existing) return { success: false, error: 'Item not found in cart.' };

      const nextQty = existing.quantity + delta;
      const prevCart = cartItems;
      setCartError(null);

      if (nextQty <= 0) {
        setCartItems((curr) => curr.filter((c) => c.productId !== existing.productId));
        if (!uid) return { success: true };
        try {
          await removeCartItemDoc(uid, existing.productId);
          return { success: true };
        } catch (err) {
          setCartItems(prevCart);
          const msg = reportFirestoreError(
            err,
            OperationType.DELETE,
            `users/${uid}/cart/${existing.productId}`,
            'Could not remove item from your cloud cart.'
          );
          setCartError(msg);
          return { success: false, error: msg };
        }
      }

      const clamped = Math.min(99, nextQty);
      setCartItems((curr) =>
        curr.map((c) => (c.productId === existing.productId ? { ...c, quantity: clamped } : c))
      );

      if (!uid) return { success: true };
      try {
        await updateCartItemQty(uid, existing.productId, clamped);
        return { success: true };
      } catch (err) {
        setCartItems(prevCart);
        const msg = reportFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${uid}/cart/${existing.productId}`,
          'Could not update item quantity.'
        );
        setCartError(msg);
        return { success: false, error: msg };
      }
    },
    [cartItems, uid]
  );

  const removeFromCart = useCallback(
    async (productId: string): Promise<ActionResult> => {
      const safeId = toSafeDocumentId(productId, 'craft');
      const prevCart = cartItems;
      setCartError(null);
      setCartItems((curr) => curr.filter((c) => c.productId !== safeId && c.productId !== productId));

      if (!uid) return { success: true };
      try {
        await removeCartItemDoc(uid, safeId);
        return { success: true };
      } catch (err) {
        setCartItems(prevCart);
        const msg = reportFirestoreError(
          err,
          OperationType.DELETE,
          `users/${uid}/cart/${safeId}`,
          'Could not remove item from your cloud cart.'
        );
        setCartError(msg);
        return { success: false, error: msg };
      }
    },
    [cartItems, uid]
  );

  const clearCart = useCallback(async (): Promise<ActionResult> => {
    const prevCart = cartItems;
    const ids = cartItems.map((c) => c.productId);
    setCartError(null);
    setCartItems([]);

    if (!uid) return { success: true };
    try {
      await clearCartDocs(uid, ids);
      return { success: true };
    } catch (err) {
      setCartItems(prevCart);
      const msg = reportFirestoreError(
        err,
        OperationType.DELETE,
        `users/${uid}/cart`,
        'Could not clear your cloud cart.'
      );
      setCartError(msg);
      return { success: false, error: msg };
    }
  }, [cartItems, uid]);

  // ---------------- WISHLIST ACTIONS ----------------

  const toggleWishlist = useCallback(
    async (title: string): Promise<ActionResult> => {
      const cleanTitle = title.trim();
      if (!cleanTitle) return { success: false, error: 'Invalid item title.' };

      const itemId = makeWishlistItemId(cleanTitle);
      const exists = wishlistItems.some(
        (w) => w.itemId === itemId || w.title.toLowerCase() === cleanTitle.toLowerCase()
      );
      const prevWishlist = wishlistItems;
      setWishlistError(null);

      if (exists) {
        setWishlistItems((curr) =>
          curr.filter((w) => w.itemId !== itemId && w.title.toLowerCase() !== cleanTitle.toLowerCase())
        );
        if (!uid) return { success: true };
        try {
          await removeWishlistItemDoc(uid, itemId);
          return { success: true };
        } catch (err) {
          setWishlistItems(prevWishlist);
          const msg = reportFirestoreError(
            err,
            OperationType.DELETE,
            `users/${uid}/wishlist/${itemId}`,
            'Could not remove item from your cloud wishlist.'
          );
          setWishlistError(msg);
          return { success: false, error: msg };
        }
      }

      const meta = inferWishlistMeta(cleanTitle);
      const newRecord: WishlistItemRecord = {
        userId: uid || 'guest',
        itemId,
        title: cleanTitle,
        ...meta,
      };
      setWishlistItems((curr) => [newRecord, ...curr]);

      if (!uid) return { success: true };
      try {
        await addWishlistItemDoc(uid, { itemId, title: cleanTitle, ...meta });
        return { success: true };
      } catch (err) {
        setWishlistItems(prevWishlist);
        const msg = reportFirestoreError(
          err,
          OperationType.WRITE,
          `users/${uid}/wishlist/${itemId}`,
          'Could not save item to your cloud wishlist.'
        );
        setWishlistError(msg);
        return { success: false, error: msg };
      }
    },
    [wishlistItems, uid]
  );

  const wishlist = useMemo(() => wishlistItems.map((w) => w.title), [wishlistItems]);

  const isWishlisted = useCallback(
    (title: string) => {
      const lower = title.trim().toLowerCase();
      return wishlistItems.some((w) => w.title.toLowerCase() === lower);
    },
    [wishlistItems]
  );

  // ---------------- DEMO ORDER ACTION ----------------

  const placeDemoOrder = useCallback(
    async (params: {
      paymentMethod: DemoPaymentMethod;
      shippingAddress: DemoShippingAddress;
    }): Promise<ActionResult<DemoOrderRecord>> => {
      if (!uid || !user) {
        return {
          success: false,
          error: 'Please sign in to place a demo order and save it to your account.',
        };
      }
      if (cartItems.length === 0) {
        return { success: false, error: 'Your cart is empty.' };
      }
      setOrdersError(null);
      try {
        const order = await createDemoOrderAndClearCart({
          uid,
          customerName: params.shippingAddress.fullName || user.name,
          customerEmail: user.email,
          cartItems,
          paymentMethod: params.paymentMethod,
          shippingAddress: params.shippingAddress,
        });
        setOrders((curr) => [{ ...order, createdAt: Date.now() }, ...curr]);
        setCartItems([]);
        return { success: true, data: order };
      } catch (err) {
        const msg = reportFirestoreError(
          err,
          OperationType.CREATE,
          `users/${uid}/orders`,
          'Could not save your demo order to Cloud Firestore.'
        );
        setOrdersError(msg);
        return { success: false, error: msg };
      }
    },
    [uid, user, cartItems]
  );

  // ---------------- SAVED TRIPS ACTIONS ----------------

  const saveTrip = useCallback(
    async (
      trip: Omit<SavedTripRecord, 'tripId' | 'userId' | 'createdAt' | 'updatedAt'> & { tripId?: string }
    ): Promise<ActionResult<SavedTripRecord>> => {
      if (!uid) {
        return { success: false, error: 'Please sign in to save trips to your account.' };
      }
      setTripsError(null);
      try {
        const saved = await saveUserTripDoc(uid, trip);
        setSavedTrips((curr) => [
          { ...saved, createdAt: Date.now(), updatedAt: Date.now() },
          ...curr.filter((t) => t.tripId !== saved.tripId),
        ]);
        return { success: true, data: saved };
      } catch (err) {
        const msg = reportFirestoreError(
          err,
          OperationType.WRITE,
          `users/${uid}/savedTrips`,
          'Could not save trip to Cloud Firestore.'
        );
        setTripsError(msg);
        return { success: false, error: msg };
      }
    },
    [uid]
  );

  const deleteTrip = useCallback(
    async (tripId: string): Promise<ActionResult> => {
      if (!uid) {
        return { success: false, error: 'Please sign in to manage saved trips.' };
      }
      const prev = savedTrips;
      setTripsError(null);
      setSavedTrips((curr) => curr.filter((t) => t.tripId !== tripId));
      try {
        await deleteUserTripDoc(uid, tripId);
        return { success: true };
      } catch (err) {
        setSavedTrips(prev);
        const msg = reportFirestoreError(
          err,
          OperationType.DELETE,
          `users/${uid}/savedTrips/${tripId}`,
          'Could not delete saved trip.'
        );
        setTripsError(msg);
        return { success: false, error: msg };
      }
    },
    [uid, savedTrips]
  );

  // ---------------- QUIZ PROGRESS ACTIONS ----------------

  const saveQuizAttempt = useCallback(
    async (
      attempt: Omit<QuizAttemptRecord, 'attemptId' | 'userId' | 'completedAt'>
    ): Promise<ActionResult<QuizAttemptRecord>> => {
      if (!uid) {
        return { success: false, error: 'Sign in to save your quiz history to the cloud.' };
      }
      setQuizError(null);
      try {
        const saved = await saveUserQuizAttemptDoc(uid, attempt);
        setQuizAttempts((curr) => [{ ...saved, completedAt: Date.now() }, ...curr]);
        return { success: true, data: saved };
      } catch (err) {
        const msg = reportFirestoreError(
          err,
          OperationType.CREATE,
          `users/${uid}/quizProgress`,
          'Could not save quiz progress to Cloud Firestore.'
        );
        setQuizError(msg);
        return { success: false, error: msg };
      }
    },
    [uid]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0),
    [cartItems]
  );

  return (
    <UserDataContext.Provider
      value={{
        cartItems,
        cartCount,
        cartLoading,
        cartError,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlistItems,
        wishlist,
        wishlistLoading,
        wishlistError,
        toggleWishlist,
        isWishlisted,
        orders,
        ordersLoading,
        ordersError,
        refreshOrders,
        placeDemoOrder,
        savedTrips,
        tripsLoading,
        tripsError,
        refreshTrips,
        saveTrip,
        deleteTrip,
        quizAttempts,
        quizLoading,
        quizError,
        refreshQuizAttempts,
        saveQuizAttempt,
      }}
    >
      {children}
    </UserDataContext.Provider>
  );
};

export const useUserData = () => {
  const ctx = useContext(UserDataContext);
  if (!ctx) {
    throw new Error('useUserData must be used within a UserDataProvider');
  }
  return ctx;
};
