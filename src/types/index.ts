// ── Auth ──────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  plan?: 'free' | 'pro' | 'premium';
  tripsGenerated?: number;
  tripsLimit?: number;
  credits?: number;
  referralCode?: string;
  referralCount?: number;
  joinedAt?: string;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  budget: string;
  travelers: string;
  interests: string[];
  onboardingComplete?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// ── AI Detection ─────────────────────────────────────
export interface DetectedPlace {
  name: string;
  type: string;
  confidence: number;
  description: string;
  location?: {
    lat: number;
    lng: number;
    city?: string;
    country?: string;
  };
}

export interface DetectionResult {
  places: DetectedPlace[];
  tags: string[];
  mood: string;
}

// ── Trip Plan ────────────────────────────────────────
export interface TripActivity {
  id: string;
  time: string;
  title: string;
  description: string;
  duration: string;
  icon: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
}

export interface TripDay {
  day: number;
  date: string;
  activities: TripActivity[];
}

export interface TripPlan {
  id: string;
  title: string;
  destination: string;
  duration: string;
  coverImageUri?: string;
  summary: string;
  highlights: string[];
  days: TripDay[];
  estimatedBudget?: {
    currency: string;
    low: number;
    high: number;
  };
  bestTimeToVisit?: string;
  departureDate?: string;
  shareUrl?: string;
  createdAt: string;
  status?: 'draft' | 'saved' | 'completed';
}

// ── Dashboard ────────────────────────────────────────
export interface DashboardData {
  greeting: string;
  whereToNext: DestinationSuggestion[];
  recentTrips: TripPlan[];
  featuredProducts: ProductCard[];
  stats: UserStats;
}

export interface DestinationSuggestion {
  id: string;
  name: string;
  country: string;
  imageUrl: string;
  tagline: string;
  avgBudget?: string;
}

export interface ProductCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  route: string;
}

export interface UserStats {
  tripsPlanned: number;
  countriesExplored: number;
  photosSnapped: number;
}

// ── Plan Your Way ────────────────────────────────────
export interface Country {
  code: string;
  name: string;
  flag: string;
  imageUrl?: string;
  popular?: boolean;
}

export interface TripPreferences {
  destinations: DestinationLeg[];
  duration: string;
  travelers: string;
  budget: string;
  interests: string[];
  startDate?: string;
  country: string; // kept for single-dest backward compat
}

export interface DestinationLeg {
  country: string;
  city?: string;
  days: number;
}

export type DurationOption = '3 days' | '5 days' | '7 days' | '10 days' | '14 days';
export type TravelerOption = 'Solo' | 'Couple' | 'Family' | 'Friends' | 'Group';
export type BudgetOption = 'Budget' | 'Mid-Range' | 'Luxury' | 'Ultra-Luxury';
export type InterestOption =
  | 'Adventure'
  | 'Culture'
  | 'Food'
  | 'Nature'
  | 'Nightlife'
  | 'Relaxation'
  | 'Shopping'
  | 'Photography'
  | 'History'
  | 'Wildlife';

// ── Inspire Me ───────────────────────────────────────
export interface InspireMeRequest {
  budget: string;
  days: number;
  month: string;
  interests?: string[];
}

export interface InspireSuggestion {
  id: string;
  destination: string;
  country: string;
  imageUrl: string;
  reason: string;
  avgCost: string;
  bestFor: string[];
  weatherSummary: string;
}

// ── Collaborative Trips ──────────────────────────────
export interface TripCollaborator {
  userId: string;
  name: string;
  avatarUrl?: string;
  role: 'owner' | 'viewer';
}

export interface SharedTrip {
  tripId: string;
  shareCode: string;
  shareUrl: string;
  collaborators: TripCollaborator[];
}

// ── Himalayan Treks ──────────────────────────────────
export interface Trek {
  id: string;
  name: string;
  region: string;
  country: string;
  difficulty: 'Easy' | 'Moderate' | 'Difficult' | 'Extreme';
  duration: string;
  maxAltitude: string;
  distance: string;
  bestSeason: string;
  imageUrl: string;
  description: string;
  highlights: string[];
  rating: number;
  reviewCount: number;
  priceFrom?: number;
  currency?: string;
}

export interface TrekDetail extends Trek {
  overview: string;
  itinerary: TrekItineraryDay[];
  includes: string[];
  excludes: string[];
  essentialGear: string[];
  faqs: TrekFAQ[];
  permits?: TrekPermit[];
}

export interface TrekItineraryDay {
  day: number;
  title: string;
  description: string;
  altitude?: string;
  distance?: string;
  accommodation?: string;
}

export interface TrekFAQ {
  question: string;
  answer: string;
}

export interface TrekPermit {
  name: string;
  description: string;
  cost: string;
  applyUrl?: string;
  requiredFor: string;
}

// ── In-App Purchases ─────────────────────────────────
export interface PlanTier {
  id: string;
  name: string;
  price: string;
  period: string;
  features: string[];
  tripsPerMonth: number;
  popular?: boolean;
  productId: string; // RevenueCat product ID
}

// ── Trip History ─────────────────────────────────────
export interface TripHistoryEntry {
  id: string;
  title: string;
  destination: string;
  coverImageUri?: string;
  createdAt: string;
  status: 'draft' | 'saved' | 'completed';
  source: 'snap' | 'plan' | 'inspire';
}

// ── Push Notifications ───────────────────────────────
export interface NotificationPrefs {
  tripReady: boolean;
  reminders: boolean;
  inactivityNudge: boolean;
  marketing: boolean;
}

// ── Navigation ───────────────────────────────────────
export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type OnboardingParamList = {
  OnboardingSlides: undefined;
  OnboardingPreferences: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Camera: undefined;
  PlanYourWay: undefined;
  Trips: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
  TripPlan: { plan: TripPlan };
  TrekDetail: { trekId: string };
  TrekList: undefined;
  InspireMe: undefined;
  TripHistory: undefined;
  Paywall: { source?: string };
  ShareTrip: { trip: TripPlan };
  CollaborativeTrip: { tripId: string };
};
