import { api, storeTokens } from './client';
import type {
  AuthResponse,
  LoginRequest,
  SignupRequest,
  DetectionResult,
  TripPlan,
  TripPreferences,
  User,
  UserPreferences,
  DashboardData,
  Country,
  Trek,
  TrekDetail,
  InspireMeRequest,
  InspireSuggestion,
  SharedTrip,
  TripHistoryEntry,
} from '../types';

// ── Auth ─────────────────────────────────────────────
export async function login(data: LoginRequest): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/login', data, { auth: false });
  await storeTokens(response.tokens.accessToken, response.tokens.refreshToken);
  return response;
}

export async function signup(data: SignupRequest): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/signup', data, { auth: false });
  await storeTokens(response.tokens.accessToken, response.tokens.refreshToken);
  return response;
}

export async function getProfile(): Promise<User> {
  return api.get<User>('/auth/me');
}

export async function updateProfile(data: Partial<User>): Promise<User> {
  return api.put<User>('/auth/me', data);
}

export async function savePreferences(prefs: UserPreferences): Promise<User> {
  return api.put<User>('/auth/me/preferences', prefs);
}

// ── Dashboard ────────────────────────────────────────
export async function getDashboard(): Promise<DashboardData> {
  return api.get<DashboardData>('/dashboard');
}

// ── AI Detection ─────────────────────────────────────
export async function detectPlace(imageUri: string): Promise<DetectionResult> {
  return api.uploadImage<DetectionResult>('/detect', imageUri);
}

// ── Trip Plans ───────────────────────────────────────
export async function generateTripPlan(
  detection: DetectionResult,
  imageUri?: string,
): Promise<TripPlan> {
  return api.post<TripPlan>('/trips/generate', {
    places: detection.places,
    tags: detection.tags,
    mood: detection.mood,
  });
}

export async function generateCustomTripPlan(
  preferences: TripPreferences,
): Promise<TripPlan> {
  return api.post<TripPlan>('/trips/plan', preferences);
}

export async function getTrips(): Promise<TripPlan[]> {
  return api.get<TripPlan[]>('/trips');
}

export async function getTripById(id: string): Promise<TripPlan> {
  return api.get<TripPlan>(`/trips/${id}`);
}

export async function deleteTrip(id: string): Promise<void> {
  return api.delete<void>(`/trips/${id}`);
}

// ── Trip History ─────────────────────────────────────
export async function getTripHistory(): Promise<TripHistoryEntry[]> {
  return api.get<TripHistoryEntry[]>('/trips/history');
}

// ── Sharing & Collaboration ──────────────────────────
export async function shareTrip(tripId: string): Promise<SharedTrip> {
  return api.post<SharedTrip>(`/trips/${tripId}/share`);
}

export async function getSharedTrip(shareCode: string): Promise<TripPlan> {
  return api.get<TripPlan>(`/trips/shared/${shareCode}`, { auth: false });
}

// ── Plan Your Way ────────────────────────────────────
export async function getCountries(): Promise<Country[]> {
  return api.get<Country[]>('/countries');
}

// ── Inspire Me ───────────────────────────────────────
export async function getInspiration(
  request: InspireMeRequest,
): Promise<InspireSuggestion[]> {
  return api.post<InspireSuggestion[]>('/inspire', request);
}

// ── Himalayan Treks ──────────────────────────────────
export async function getTreks(): Promise<Trek[]> {
  return api.get<Trek[]>('/treks');
}

export async function getTrekById(id: string): Promise<TrekDetail> {
  return api.get<TrekDetail>(`/treks/${id}`);
}

// ── Push Notifications ───────────────────────────────
export async function registerPushToken(token: string): Promise<void> {
  return api.post<void>('/notifications/register', { pushToken: token });
}
