import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { savePreferences } from '../../api/endpoints';
import { markOnboardingComplete } from '../../utils/offlineStorage';
import Chip from '../../components/Chip';
import GradientButton from '../../components/GradientButton';
import { colors, spacing, typography, radius } from '../../theme';
import type {
  RootStackParamList,
  BudgetOption,
  TravelerOption,
  InterestOption,
} from '../../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const BUDGETS: BudgetOption[] = ['Budget', 'Mid-Range', 'Luxury', 'Ultra-Luxury'];
const TRAVELERS: TravelerOption[] = ['Solo', 'Couple', 'Family', 'Friends', 'Group'];
const INTERESTS: { label: InterestOption; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Adventure', icon: 'rocket-outline' },
  { label: 'Culture', icon: 'library-outline' },
  { label: 'Food', icon: 'restaurant-outline' },
  { label: 'Nature', icon: 'leaf-outline' },
  { label: 'Nightlife', icon: 'moon-outline' },
  { label: 'Relaxation', icon: 'bed-outline' },
  { label: 'Shopping', icon: 'bag-outline' },
  { label: 'Photography', icon: 'camera-outline' },
  { label: 'History', icon: 'time-outline' },
  { label: 'Wildlife', icon: 'paw-outline' },
];

export default function OnboardingPreferencesScreen() {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const [budget, setBudget] = useState('');
  const [travelers, setTravelers] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest],
    );
  };

  const canFinish = budget && travelers && interests.length >= 2;

  const handleFinish = async () => {
    setSaving(true);
    try {
      await savePreferences({
        budget,
        travelers,
        interests,
        onboardingComplete: true,
      });
      await markOnboardingComplete();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Navigate to main app — RootNavigator will handle the switch
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch {
      // If save fails, still let them proceed
      await markOnboardingComplete();
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    await markOnboardingComplete();
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.emoji}>✈️</Text>
        <Text style={styles.title}>Tell us about you</Text>
        <Text style={styles.subtitle}>
          We'll personalize your first trip plan based on these preferences.
        </Text>

        {/* Budget */}
        <Text style={styles.sectionLabel}>Budget preference</Text>
        <View style={styles.chipWrap}>
          {BUDGETS.map((b) => (
            <Chip
              key={b}
              label={b}
              selected={budget === b}
              onPress={() => setBudget(b)}
            />
          ))}
        </View>

        {/* Travelers */}
        <Text style={styles.sectionLabel}>Who are you traveling with?</Text>
        <View style={styles.chipWrap}>
          {TRAVELERS.map((t) => (
            <Chip
              key={t}
              label={t}
              selected={travelers === t}
              icon={
                t === 'Solo'
                  ? 'person-outline'
                  : t === 'Couple'
                    ? 'heart-outline'
                    : 'people-outline'
              }
              onPress={() => setTravelers(t)}
            />
          ))}
        </View>

        {/* Interests */}
        <Text style={styles.sectionLabel}>
          What excites you? (pick at least 2)
        </Text>
        <View style={styles.chipWrap}>
          {INTERESTS.map((i) => (
            <Chip
              key={i.label}
              label={i.label}
              icon={i.icon}
              selected={interests.includes(i.label)}
              onPress={() => toggleInterest(i.label)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <GradientButton
          title={saving ? 'Saving...' : 'Start Exploring'}
          onPress={handleFinish}
          loading={saving}
          disabled={!canFinish}
        />
        <GradientButton
          title="Skip for now"
          onPress={handleSkip}
          variant="outline"
          style={{ marginTop: spacing.sm }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    padding: spacing.lg,
    paddingTop: 80,
    paddingBottom: spacing.lg,
  },
  emoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.gray[900],
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.caption,
    color: colors.gray[500],
    textAlign: 'center',
    marginBottom: spacing.xl,
    maxWidth: 300,
    alignSelf: 'center',
  },
  sectionLabel: {
    ...typography.bodyBold,
    color: colors.gray[800],
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  bottomBar: {
    padding: spacing.lg,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
});
