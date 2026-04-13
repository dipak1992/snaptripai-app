import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import OnboardingPreferencesScreen from '../screens/onboarding/OnboardingPreferencesScreen';
import type { OnboardingParamList } from '../types';

const Stack = createNativeStackNavigator<OnboardingParamList>();

export default function OnboardingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="OnboardingSlides" component={OnboardingScreen} />
      <Stack.Screen
        name="OnboardingPreferences"
        component={OnboardingPreferencesScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}
