export interface StateDossier {
  id: string;
  name: string;
  code: string;
  region: string;
  epigraph: string;
  capital: string;
  monumentsCount: string;
  unescoSites: string;
  giCraftsCount: number;
  featuredMonuments: {
    name: string;
    era: string;
    image: string;
    description: string;
    architecture: string;
  }[];
  featuredCrafts: {
    name: string;
    type: 'verified' | 'festival';
    image: string;
    description: string;
    artisanCommunity: string;
    giTag: string;
  }[];
  livingTraditions: string[];
  curatorNote: string;
  coordinates: {
    lat: string;
    lng: string;
  };
  svgId: string;
}

export interface GICraftItem {
  id: string;
  name: string;
  state: string;
  region: string;
  category: 'Textiles & Handloom' | 'Pottery & Ceramics' | 'Metalcraft & Filigree' | 'Folk Painting' | 'Woodwork & Leather' | 'Leather & Footwear';
  price: number;
  artisanName: string;
  cooperative: string;
  giTagNumber: string;
  image: string;
  description: string;
  provenanceDetails: {
    material: string;
    technique: string;
    timeToCreate: string;
    blockchainHash: string;
  };
  inStock: boolean;
  featured?: boolean;
}

export interface MonumentRecord {
  id: string;
  name: string;
  state: string;
  location: string;
  builtBy: string;
  century: string;
  style: 'Rock-Cut Cave' | 'Dravidian' | 'Nagara' | 'Maratha Military' | 'Indo-Islamic' | 'Kalinga';
  unescoStatus: boolean;
  image: string;
  epigraphyDetails: string;
  description: string;
}

export interface LivingCultureRecord {
  id: string;
  name: string;
  type: 'Classical Dance' | 'Ritual Theater' | 'Martial Art' | 'Folk Music' | 'Sacred Festival';
  state: string;
  region: string;
  originEra: string;
  description: string;
  image: string;
  significance: string;
}

export interface PilgrimageSite {
  id: string;
  name: string;
  state: string;
  district: string;
  deity: string;
  period: string;
  history: string;
  traditionalBeliefs: string;
  architecture: string;
  significance: string;
  travelInfo: {
    nearestCity: string;
    howToReach: string;
    accommodation: string;
    timings: string;
  };
  image: string;
  status: 'Open' | 'Closed' | 'Seasonal' | 'Restricted';
}

export interface FoodCuisineItem {
  id: string;
  name: string;
  state: string;
  category: 'Traditional' | 'Street Food' | 'Festival Delicacy' | 'Beverage';
  ingredients: string;
  description: string;
  culturalSignificance: string;
  whereToExperience: string;
  image: string;
}

export interface HeritageTimelineEvent {
  era: 'Ancient' | 'Medieval' | 'Colonial' | 'Modern';
  year: string;
  title: string;
  dynasty: string;
  description: string;
  significance: string;
}

export interface DestinationStatusItem {
  id: string;
  name: string;
  state: string;
  category: 'Pilgrimage' | 'Monument' | 'Cave' | 'Nature' | 'Fort';
  status: 'Open' | 'Closed' | 'Partially Open' | 'Restricted' | 'Seasonal' | 'Temporarily Closed';
  visitingHours: string;
  seasonalNotice?: string;
  roadStatus: string;
  officialSource: string;
  lastUpdated: string;
  similarDestinationsIfClosed?: string[];
}

export interface FairPriceEstimate {
  service: string;
  typicalRange: string;
  alertThreshold: string;
  advice: string;
}

export interface TourRoute {
  id: string;
  title: string;
  region: string;
  duration: string;
  statesCovered: string[];
  highlights: string[];
  theme: string;
  image: string;
  description: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  state?: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  curatorInsight: string;
}

// ---- Firestore Persistence Models ----

export interface CartItemRecord {
  userId: string;
  productId: string;
  name: string;
  state: string;
  region: string;
  category: GICraftItem['category'];
  price: number;
  quantity: number;
  artisanName: string;
  cooperative: string;
  giTagNumber: string;
  image: string;
  updatedAt?: unknown;
}

export interface WishlistItemRecord {
  userId: string;
  itemId: string;
  title: string;
  itemType: 'craft' | 'monument' | 'state' | 'heritage';
  state?: string;
  productId?: string;
  image?: string;
  createdAt?: unknown;
}

export type DemoPaymentMethod = 'DEMO_UPI' | 'DEMO_CARD' | 'DEMO_NETBANKING';

export interface DemoOrderLineItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  giTagNumber: string;
  cooperative: string;
  artisanName: string;
  state: string;
  image: string;
}

export interface DemoShippingAddress {
  fullName: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface DemoOrderRecord {
  orderId: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: DemoOrderLineItem[];
  subtotal: number;
  artisanShare: number;
  preservationFund: number;
  totalAmount: number;
  currency: 'INR';
  paymentMethod: DemoPaymentMethod;
  paymentStatus: 'DEMO_PAID';
  orderStatus: 'DEMO_CONFIRMED';
  certificateId: string;
  provenanceRef: string;
  shippingAddress: DemoShippingAddress;
  isDemo: true;
  createdAt?: unknown;
}

export interface SavedTripRecord {
  tripId: string;
  userId: string;
  title: string;
  tripType: 'custom' | 'curated';
  destState: string;
  days: number;
  people: number;
  budgetTier: 'budget' | 'moderate' | 'premium';
  interests: string[];
  estimatedTotal: number;
  perPersonEstimate: number;
  routeId?: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizAttemptRecord {
  attemptId: string;
  userId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  rankTitle: string;
  answers: number[];
  completedAt?: unknown;
}

