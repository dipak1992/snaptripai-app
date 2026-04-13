import Purchases, {
  PurchasesPackage,
  CustomerInfo,
} from 'react-native-purchases';
import { Platform } from 'react-native';
import type { PlanTier } from '../types';

// RevenueCat API keys — replace with your actual keys
const REVENUECAT_IOS_KEY = 'appl_YOUR_IOS_KEY';
const REVENUECAT_ANDROID_KEY = 'goog_YOUR_ANDROID_KEY';

let initialized = false;

export async function initPurchases(userId?: string): Promise<void> {
  if (initialized) return;

  const apiKey = Platform.OS === 'ios' ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;

  Purchases.configure({
    apiKey,
    appUserID: userId || undefined,
  });

  initialized = true;
}

export async function getOfferings(): Promise<PurchasesPackage[]> {
  try {
    const offerings = await Purchases.getOfferings();
    if (offerings.current && offerings.current.availablePackages.length > 0) {
      return offerings.current.availablePackages;
    }
    return [];
  } catch {
    return [];
  }
}

export async function purchasePackage(
  pkg: PurchasesPackage,
): Promise<CustomerInfo | null> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return customerInfo;
  } catch (e: unknown) {
    const error = e as { userCancelled?: boolean };
    if (error.userCancelled) return null;
    throw e;
  }
}

export async function restorePurchases(): Promise<CustomerInfo> {
  return Purchases.restorePurchases();
}

export async function getCustomerInfo(): Promise<CustomerInfo> {
  return Purchases.getCustomerInfo();
}

export async function isProUser(): Promise<boolean> {
  try {
    const info = await Purchases.getCustomerInfo();
    return (
      typeof info.entitlements.active['pro'] !== 'undefined' ||
      typeof info.entitlements.active['premium'] !== 'undefined'
    );
  } catch {
    return false;
  }
}

// Static plan tiers for display before RevenueCat loads
export const PLAN_TIERS: PlanTier[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    features: [
      '3 AI trip plans / month',
      'Snap Trip detection',
      'Basic itineraries',
    ],
    tripsPerMonth: 3,
    productId: '',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$9.99',
    period: '/month',
    features: [
      'Unlimited AI trip plans',
      'Multi-destination trips',
      'Offline access',
      'PDF export',
      'Priority AI generation',
    ],
    tripsPerMonth: -1,
    popular: true,
    productId: 'snaptripai_pro_monthly',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '$79.99',
    period: '/year',
    features: [
      'Everything in Pro',
      'Collaborative trips',
      'Trek booking assist',
      'Personal travel concierge',
      'Early access features',
    ],
    tripsPerMonth: -1,
    productId: 'snaptripai_premium_annual',
  },
];
