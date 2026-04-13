import AsyncStorage from '@react-native-async-storage/async-storage';
import type { TripPlan } from '../types';

const KEYS = {
  CACHED_TRIPS: 'snaptripai_cached_trips',
  ONBOARDING_DONE: 'snaptripai_onboarding_done',
  LAST_PAYWALL_SHOWN: 'snaptripai_last_paywall',
} as const;

// ── Trip Offline Cache ───────────────────────────────
export async function cacheTripPlan(plan: TripPlan): Promise<void> {
  try {
    const existing = await getCachedTrips();
    const updated = [plan, ...existing.filter((t) => t.id !== plan.id)];
    await AsyncStorage.setItem(KEYS.CACHED_TRIPS, JSON.stringify(updated));
  } catch {
    // Silently fail — not critical
  }
}

export async function getCachedTrips(): Promise<TripPlan[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.CACHED_TRIPS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function getCachedTripById(id: string): Promise<TripPlan | null> {
  const trips = await getCachedTrips();
  return trips.find((t) => t.id === id) || null;
}

export async function removeCachedTrip(id: string): Promise<void> {
  try {
    const existing = await getCachedTrips();
    const updated = existing.filter((t) => t.id !== id);
    await AsyncStorage.setItem(KEYS.CACHED_TRIPS, JSON.stringify(updated));
  } catch {
    // Silently fail
  }
}

// ── Onboarding Flag ──────────────────────────────────
export async function isOnboardingComplete(): Promise<boolean> {
  try {
    const val = await AsyncStorage.getItem(KEYS.ONBOARDING_DONE);
    return val === 'true';
  } catch {
    return false;
  }
}

export async function markOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(KEYS.ONBOARDING_DONE, 'true');
}

// ── Paywall Timing ───────────────────────────────────
export async function shouldShowPaywall(): Promise<boolean> {
  try {
    const last = await AsyncStorage.getItem(KEYS.LAST_PAYWALL_SHOWN);
    if (!last) return false; // never shown — show after first trip
    const diff = Date.now() - parseInt(last, 10);
    // Don't show more than once every 24 hours
    return diff > 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export async function markPaywallShown(): Promise<void> {
  await AsyncStorage.setItem(KEYS.LAST_PAYWALL_SHOWN, Date.now().toString());
}

export async function hasEverGeneratedTrip(): Promise<boolean> {
  try {
    const trips = await getCachedTrips();
    return trips.length > 0;
  } catch {
    return false;
  }
}
