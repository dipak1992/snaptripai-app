import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { isOnboardingComplete } from '../utils/offlineStorage';
import AuthStack from './AuthStack';
import OnboardingStack from './OnboardingStack';
import MainTabs from './MainTabs';
import TripPlanScreen from '../screens/main/TripPlanScreen';
import TrekListScreen from '../screens/treks/TrekListScreen';
import TrekDetailScreen from '../screens/treks/TrekDetailScreen';
import InspireMeScreen from '../screens/main/InspireMeScreen';
import TripHistoryScreen from '../screens/main/TripHistoryScreen';
import PaywallScreen from '../screens/main/PaywallScreen';
import CollaborativeTripScreen from '../screens/main/CollaborativeTripScreen';
import type { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { isAuthenticated } = useAuth();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      isOnboardingComplete().then(setOnboardingDone);
    }
  }, [isAuthenticated]);

  // Wait for onboarding check when authenticated
  if (isAuthenticated && onboardingDone === null) return null;

  const initialRoute: keyof RootStackParamList =
    isAuthenticated && !onboardingDone ? 'Onboarding' : 'Main';

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={isAuthenticated ? initialRoute : 'Auth'}
    >
      {!isAuthenticated ? (
        <Stack.Screen
          name="Auth"
          component={AuthStack}
          options={{ animationTypeForReplace: 'pop' }}
        />
      ) : (
        <>
          {!onboardingDone && (
            <Stack.Screen name="Onboarding" component={OnboardingStack} />
          )}
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen
            name="TripPlan"
            component={TripPlanScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="TrekList"
            component={TrekListScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="TrekDetail"
            component={TrekDetailScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="InspireMe"
            component={InspireMeScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="TripHistory"
            component={TripHistoryScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="Paywall"
            component={PaywallScreen}
            options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
          />
          <Stack.Screen
            name="CollaborativeTrip"
            component={CollaborativeTripScreen}
            options={{ animation: 'slide_from_right' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
