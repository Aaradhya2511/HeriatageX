import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db, OperationType, toSafeDocumentId } from '../lib/firebase.ts';
import type {
  GICraftItem,
  CartItemRecord,
  WishlistItemRecord,
  DemoOrderRecord,
  DemoOrderLineItem,
  DemoPaymentMethod,
  DemoShippingAddress,
  SavedTripRecord,
  QuizAttemptRecord,
} from '../types.ts';

function generateOrderCode(prefix: string): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${y}${m}${d}-${rand}`;
}

export function generateDemoOrderId(): string {
  return generateOrderCode('HX-DEMO');
}

export function generateDemoCertificateId(): string {
  return generateOrderCode('CERT-GI-DEMO');
}

export function generateDemoProvenanceRef(): string {
  const hex = Math.random().toString(16).slice(2, 10).padEnd(8, '0');
  return `DEMO-PROV-0x${hex}`;
}

// Convert Firestore Timestamp or ISO/number to epoch ms for safe client-side sorting
export function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (typeof value === 'object' && value !== null) {
    const maybeTs = value as { toMillis?: () => number; seconds?: number };
    if (typeof maybeTs.toMillis === 'function') return maybeTs.toMillis();
    if (typeof maybeTs.seconds === 'number') return maybeTs.seconds * 1000;
  }
  return 0;
}

export function formatFirestoreDate(value: unknown): string {
  const ms = toMillis(value);
  if (!ms) return 'Just now';
  return new Date(ms).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// ---------------- PUBLIC PRODUCTS CATALOG ----------------

export async function fetchProductsCatalog(): Promise<GICraftItem[]> {
  const q = query(collection(db, 'products'), limit(50));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return [];

  return snapshot.docs.map((d) => {
    const data = d.data() as Partial<GICraftItem>;
    return {
      id: data.id || d.id,
      name: String(data.name || ''),
      state: String(data.state || ''),
      region: String(data.region || ''),
      category: (data.category || 'Textiles & Handloom') as GICraftItem['category'],
      price: Number(data.price || 0),
      artisanName: String(data.artisanName || ''),
      cooperative: String(data.cooperative || ''),
      giTagNumber: String(data.giTagNumber || ''),
      image: String(data.image || ''),
      description: String(data.description || ''),
      provenanceDetails: {
        material: String(data.provenanceDetails?.material || ''),
        technique: String(data.provenanceDetails?.technique || ''),
        timeToCreate: String(data.provenanceDetails?.timeToCreate || ''),
        blockchainHash: String(data.provenanceDetails?.blockchainHash || ''),
      },
      inStock: data.inStock !== false,
      featured: Boolean(data.featured),
    };
  });
}

// ---------------- SHOPPING CART (/users/{uid}/cart/{productId}) ----------------

export async function upsertCartItem(
  uid: string,
  item: GICraftItem,
  quantity: number
): Promise<void> {
  const safeProductId = toSafeDocumentId(item.id, 'craft');
  const clampedQty = Math.min(99, Math.max(1, Math.floor(quantity)));
  const docRef = doc(db, 'users', uid, 'cart', safeProductId);

  const payload: CartItemRecord = {
    userId: uid,
    productId: safeProductId,
    name: item.name.slice(0, 140),
    state: item.state.slice(0, 80),
    region: item.region.slice(0, 100),
    category: item.category,
    price: Math.max(1, Math.round(item.price)),
    quantity: clampedQty,
    artisanName: item.artisanName.slice(0, 120),
    cooperative: item.cooperative.slice(0, 140),
    giTagNumber: item.giTagNumber.slice(0, 60),
    image: item.image.slice(0, 1000),
    updatedAt: serverTimestamp(),
  };

  await setDoc(docRef, payload);
}

export async function updateCartItemQty(
  uid: string,
  productId: string,
  quantity: number
): Promise<void> {
  const safeProductId = toSafeDocumentId(productId, 'craft');
  const clampedQty = Math.min(99, Math.max(1, Math.floor(quantity)));
  const docRef = doc(db, 'users', uid, 'cart', safeProductId);
  await updateDoc(docRef, {
    quantity: clampedQty,
    updatedAt: serverTimestamp(),
  });
}

export async function removeCartItemDoc(uid: string, productId: string): Promise<void> {
  const safeProductId = toSafeDocumentId(productId, 'craft');
  await deleteDoc(doc(db, 'users', uid, 'cart', safeProductId));
}

export async function clearCartDocs(uid: string, productIds: string[]): Promise<void> {
  if (productIds.length === 0) return;
  const batch = writeBatch(db);
  for (const id of productIds.slice(0, 50)) {
    const safeId = toSafeDocumentId(id, 'craft');
    batch.delete(doc(db, 'users', uid, 'cart', safeId));
  }
  await batch.commit();
}

// ---------------- WISHLIST (/users/{uid}/wishlist/{itemId}) ----------------

export function makeWishlistItemId(title: string): string {
  return toSafeDocumentId(title, 'wish');
}

export async function addWishlistItemDoc(
  uid: string,
  payload: Omit<WishlistItemRecord, 'userId' | 'createdAt'>
): Promise<void> {
  const safeItemId = toSafeDocumentId(payload.itemId, 'wish');
  const docRef = doc(db, 'users', uid, 'wishlist', safeItemId);

  const docData: Record<string, unknown> = {
    userId: uid,
    itemId: safeItemId,
    title: payload.title.trim().slice(0, 180),
    itemType: payload.itemType,
    createdAt: serverTimestamp(),
  };
  if (payload.state) docData.state = payload.state.slice(0, 80);
  if (payload.productId) docData.productId = toSafeDocumentId(payload.productId, 'craft');
  if (payload.image) docData.image = payload.image.slice(0, 1000);

  await setDoc(docRef, docData);
}

export async function removeWishlistItemDoc(uid: string, itemId: string): Promise<void> {
  const safeItemId = toSafeDocumentId(itemId, 'wish');
  await deleteDoc(doc(db, 'users', uid, 'wishlist', safeItemId));
}

// ---------------- DEMO ORDERS (/users/{uid}/orders/{orderId}) ----------------

export async function createDemoOrderAndClearCart(params: {
  uid: string;
  customerName: string;
  customerEmail: string;
  cartItems: CartItemRecord[];
  paymentMethod: DemoPaymentMethod;
  shippingAddress: DemoShippingAddress;
}): Promise<DemoOrderRecord> {
  const { uid, customerName, customerEmail, cartItems, paymentMethod, shippingAddress } = params;

  const lineItems: DemoOrderLineItem[] = cartItems.slice(0, 25).map((item) => ({
    productId: toSafeDocumentId(item.productId, 'craft'),
    name: item.name.slice(0, 140),
    price: Math.max(1, Math.round(item.price)),
    quantity: Math.min(99, Math.max(1, Math.floor(item.quantity))),
    giTagNumber: item.giTagNumber.slice(0, 60),
    cooperative: item.cooperative.slice(0, 140),
    artisanName: item.artisanName.slice(0, 120),
    state: item.state.slice(0, 80),
    image: item.image.slice(0, 1000),
  }));

  const subtotal = lineItems.reduce((sum, li) => sum + li.price * li.quantity, 0);
  const artisanShare = Math.round(subtotal * 0.85);
  const preservationFund = subtotal - artisanShare;
  const orderId = generateDemoOrderId();
  const certificateId = generateDemoCertificateId();
  const provenanceRef = generateDemoProvenanceRef();

  const orderPayload: DemoOrderRecord = {
    orderId,
    userId: uid,
    customerName: (customerName.trim() || 'HeritageX Scholar').slice(0, 120),
    customerEmail: customerEmail.trim().slice(0, 160),
    items: lineItems,
    subtotal,
    artisanShare,
    preservationFund,
    totalAmount: subtotal,
    currency: 'INR',
    paymentMethod,
    paymentStatus: 'DEMO_PAID',
    orderStatus: 'DEMO_CONFIRMED',
    certificateId,
    provenanceRef,
    shippingAddress: {
      fullName: shippingAddress.fullName.trim().slice(0, 120),
      city: shippingAddress.city.trim().slice(0, 80),
      state: shippingAddress.state.trim().slice(0, 80),
      postalCode: shippingAddress.postalCode.trim().slice(0, 20),
      country: (shippingAddress.country.trim() || 'India').slice(0, 60),
    },
    isDemo: true,
    createdAt: serverTimestamp(),
  };

  // Atomically create the immutable demo order and clear the user's cart
  const batch = writeBatch(db);
  batch.set(doc(db, 'users', uid, 'orders', orderId), orderPayload);
  for (const cartItem of cartItems.slice(0, 50)) {
    const safeId = toSafeDocumentId(cartItem.productId, 'craft');
    batch.delete(doc(db, 'users', uid, 'cart', safeId));
  }
  await batch.commit();

  return orderPayload;
}

export async function fetchUserOrders(uid: string): Promise<DemoOrderRecord[]> {
  const q = query(collection(db, 'users', uid, 'orders'), limit(50));
  const snapshot = await getDocs(q);
  const list = snapshot.docs.map((d) => d.data() as DemoOrderRecord);
  list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  return list;
}

// ---------------- SAVED TRIPS (/users/{uid}/savedTrips/{tripId}) ----------------

export async function saveUserTripDoc(
  uid: string,
  trip: Omit<SavedTripRecord, 'tripId' | 'userId' | 'createdAt' | 'updatedAt'> & { tripId?: string }
): Promise<SavedTripRecord> {
  const tripId = trip.tripId
    ? toSafeDocumentId(trip.tripId, 'trip')
    : `trip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const payload: Record<string, unknown> = {
    tripId,
    userId: uid,
    title: trip.title.trim().slice(0, 140),
    tripType: trip.tripType,
    destState: trip.destState.trim().slice(0, 80),
    days: Math.min(30, Math.max(1, Math.floor(trip.days))),
    people: Math.min(50, Math.max(1, Math.floor(trip.people))),
    budgetTier: trip.budgetTier,
    interests: trip.interests.slice(0, 15).map((s) => String(s).slice(0, 40)),
    estimatedTotal: Math.max(0, Math.round(trip.estimatedTotal)),
    perPersonEstimate: Math.max(0, Math.round(trip.perPersonEstimate)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (trip.routeId) payload.routeId = toSafeDocumentId(trip.routeId, 'route');
  if (trip.notes) payload.notes = trip.notes.trim().slice(0, 500);

  await setDoc(doc(db, 'users', uid, 'savedTrips', tripId), payload);
  return payload as unknown as SavedTripRecord;
}

export async function deleteUserTripDoc(uid: string, tripId: string): Promise<void> {
  const safeTripId = toSafeDocumentId(tripId, 'trip');
  await deleteDoc(doc(db, 'users', uid, 'savedTrips', safeTripId));
}

export async function fetchUserSavedTrips(uid: string): Promise<SavedTripRecord[]> {
  const q = query(collection(db, 'users', uid, 'savedTrips'), limit(50));
  const snapshot = await getDocs(q);
  const list = snapshot.docs.map((d) => d.data() as SavedTripRecord);
  list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  return list;
}

// ---------------- QUIZ PROGRESS (/users/{uid}/quizProgress/{attemptId}) ----------------

export async function saveUserQuizAttemptDoc(
  uid: string,
  attempt: Omit<QuizAttemptRecord, 'attemptId' | 'userId' | 'completedAt'>
): Promise<QuizAttemptRecord> {
  const attemptId = `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const clampedTotal = Math.min(50, Math.max(1, Math.floor(attempt.totalQuestions)));
  const clampedScore = Math.min(clampedTotal, Math.max(0, Math.floor(attempt.score)));

  const payload: QuizAttemptRecord = {
    attemptId,
    userId: uid,
    score: clampedScore,
    totalQuestions: clampedTotal,
    percentage: Math.min(100, Math.max(0, Math.round((clampedScore / clampedTotal) * 100))),
    rankTitle: attempt.rankTitle.trim().slice(0, 80),
    answers: attempt.answers.slice(0, 50).map((n) => Math.floor(Number(n))),
    completedAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'users', uid, 'quizProgress', attemptId), payload);
  return payload;
}

export async function fetchUserQuizAttempts(uid: string): Promise<QuizAttemptRecord[]> {
  const q = query(collection(db, 'users', uid, 'quizProgress'), limit(50));
  const snapshot = await getDocs(q);
  const list = snapshot.docs.map((d) => d.data() as QuizAttemptRecord);
  list.sort((a, b) => toMillis(b.completedAt) - toMillis(a.completedAt));
  return list;
}

export { OperationType };
