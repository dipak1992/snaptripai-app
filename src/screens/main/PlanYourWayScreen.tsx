import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getCountries, generateCustomTripPlan } from '../../api/endpoints';
import Chip from '../../components/Chip';
import GradientButton from '../../components/GradientButton';
import {
  colors,
  gradients,
  spacing,
  typography,
  radius,
  shadows,
  screen,
} from '../../theme';
import type {
  RootStackParamList,
  Country,
  TripPreferences,
  DestinationLeg,
  DurationOption,
  TravelerOption,
  BudgetOption,
  InterestOption,
} from '../../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const DURATIONS: DurationOption[] = ['3 days', '5 days', '7 days', '10 days', '14 days'];
const TRAVELERS: TravelerOption[] = ['Solo', 'Couple', 'Family', 'Friends', 'Group'];
const BUDGETS: BudgetOption[] = ['Budget', 'Mid-Range', 'Luxury', 'Ultra-Luxury'];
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

const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

type Step = 0 | 1 | 2 | 3 | 4;

export default function PlanYourWayScreen() {
  const navigation = useNavigation<Nav>();
  const [step, setStep] = useState<Step>(0);
  const [countries, setCountries] = useState<Country[]>([]);
  const [countrySearch, setCountrySearch] = useState('');
  const [generating, setGenerating] = useState(false);

  const slideAnim = useRef(new Animated.Value(0)).current;

  const [destinations, setDestinations] = useState<DestinationLeg[]>([]);
  const [prefs, setPrefs] = useState<TripPreferences>({
    country: '',
    destinations: [],
    duration: '',
    travelers: '',
    budget: '',
    interests: [],
    startDate: '',
  });

  useEffect(() => {
    (async () => {
      try {
        const data = await getCountries();
        setCountries(data);
      } catch {
        // Will show empty list; user can still type
      }
    })();
  }, []);

  const animateStep = (next: Step) => {
    Animated.timing(slideAnim, {
      toValue: -screen.width,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setStep(next);
      slideAnim.setValue(screen.width);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    });
  };

  const addDestination = (countryName: string) => {
    Haptics.selectionAsync();
    if (destinations.some((d) => d.country === countryName)) {
      setDestinations((prev) => prev.filter((d) => d.country !== countryName));
    } else {
      setDestinations((prev) => [...prev, { country: countryName, days: 3 }]);
    }
    setPrefs((p) => ({ ...p, country: countryName }));
  };

  const updateLegDays = (index: number, days: number) => {
    setDestinations((prev) =>
      prev.map((d, i) => (i === index ? { ...d, days: Math.max(1, days) } : d)),
    );
  };

  const goNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === 0 && destinations.length > 0) {
      setPrefs((p) => ({ ...p, destinations, country: destinations[0].country }));
    }
    if (step < 4) animateStep((step + 1) as Step);
  };

  const goBack = () => {
    if (step > 0) animateStep((step - 1) as Step);
  };

  const canProceed = (): boolean => {
    switch (step) {
      case 0: return destinations.length > 0;
      case 1: return prefs.duration.length > 0 && prefs.travelers.length > 0;
      case 2: return prefs.budget.length > 0;
      case 3: return prefs.interests.length > 0;
      case 4: return true; // date is optional
      default: return false;
    }
  };

  const toggleInterest = (interest: InterestOption) => {
    setPrefs((p) => ({
      ...p,
      interests: p.interests.includes(interest)
        ? p.interests.filter((i) => i !== interest)
        : [...p.interests, interest],
    }));
  };

  const handleGenerate = async () => {
    if (!canProceed()) return;
    setGenerating(true);
    try {
      const plan = await generateCustomTripPlan(prefs);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.navigate('TripPlan', { plan });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate trip plan';
      Alert.alert('Generation Failed', message);
    } finally {
      setGenerating(false);
    }
  };

  const filteredCountries = countries.filter((c) =>
    c.name.toLowerCase().includes(countrySearch.toLowerCase()),
  );

  const stepTitles = [
    'Where do you want to go?',
    'Trip details',
    'What\'s your budget?',
    'What are you into?',
    'When do you want to go?',
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={[...gradients.primary]} style={styles.header}>
        <View style={styles.headerRow}>
          {step > 0 ? (
            <TouchableOpacity onPress={goBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="arrow-back" size={24} color={colors.white} />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 24 }} />
          )}
          <Text style={styles.headerTitle}>Plan Your Way</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Progress dots */}
        <View style={styles.progressRow}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i <= step && styles.progressDotActive,
              ]}
            />
          ))}
        </View>
        <Text style={styles.stepTitle}>{stepTitles[step]}</Text>
      </LinearGradient>

      {/* Content */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.bodyContainer}
      >
        <Animated.View
          style={[styles.stepContent, { transform: [{ translateX: slideAnim }] }]}
        >
          {step === 0 && (
            <View style={styles.stepInner}>
              <View style={styles.searchBox}>
                <Ionicons name="search-outline" size={20} color={colors.gray[400]} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search countries..."
                  placeholderTextColor={colors.gray[400]}
                  value={countrySearch}
                  onChangeText={setCountrySearch}
                />
              </View>
              <FlatList
                data={filteredCountries}
                keyExtractor={(item) => item.code}
                showsVerticalScrollIndicator={false}
                style={styles.countryList}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.countryRow,
                      destinations.some((d) => d.country === item.name) && styles.countryRowSelected,
                    ]}
                    onPress={() => addDestination(item.name)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.countryFlag}>{item.flag}</Text>
                    <Text
                      style={[
                        styles.countryName,
                        destinations.some((d) => d.country === item.name) && styles.countryNameSelected,
                      ]}
                    >
                      {item.name}
                    </Text>
                    {destinations.some((d) => d.country === item.name) && (
                      <Ionicons name="checkmark-circle" size={22} color={colors.violet[600]} />
                    )}
                    {item.popular && !destinations.some((d) => d.country === item.name) && (
                      <View style={styles.popularBadge}>
                        <Text style={styles.popularText}>Popular</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {step === 1 && (
            <ScrollView style={styles.stepInner} showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Duration</Text>
              <View style={styles.chipWrap}>
                {DURATIONS.map((d) => (
                  <Chip
                    key={d}
                    label={d}
                    selected={prefs.duration === d}
                    onPress={() => setPrefs((p) => ({ ...p, duration: d }))}
                  />
                ))}
              </View>

              <Text style={[styles.fieldLabel, { marginTop: spacing.xl }]}>
                Travelers
              </Text>
              <View style={styles.chipWrap}>
                {TRAVELERS.map((t) => (
                  <Chip
                    key={t}
                    label={t}
                    selected={prefs.travelers === t}
                    icon={
                      t === 'Solo'
                        ? 'person-outline'
                        : t === 'Couple'
                          ? 'heart-outline'
                          : t === 'Family'
                            ? 'people-outline'
                            : 'people-circle-outline'
                    }
                    onPress={() => setPrefs((p) => ({ ...p, travelers: t }))}
                  />
                ))}
              </View>
            </ScrollView>
          )}

          {step === 2 && (
            <ScrollView style={styles.stepInner} showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Budget level</Text>
              {BUDGETS.map((b) => {
                const selected = prefs.budget === b;
                const icons: Record<BudgetOption, string> = {
                  Budget: '$',
                  'Mid-Range': '$$',
                  Luxury: '$$$',
                  'Ultra-Luxury': '$$$$',
                };
                return (
                  <TouchableOpacity
                    key={b}
                    style={[styles.budgetRow, selected && styles.budgetRowSelected]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setPrefs((p) => ({ ...p, budget: b }));
                    }}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.budgetIcon,
                        selected && styles.budgetIconSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.budgetIconText,
                          selected && { color: colors.white },
                        ]}
                      >
                        {icons[b]}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.budgetLabel,
                        selected && styles.budgetLabelSelected,
                      ]}
                    >
                      {b}
                    </Text>
                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={colors.violet[600]}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {step === 3 && (
            <ScrollView style={styles.stepInner} showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>
                Pick your interests ({prefs.interests.length} selected)
              </Text>
              <View style={styles.chipWrap}>
                {INTERESTS.map((i) => (
                  <Chip
                    key={i.label}
                    label={i.label}
                    icon={i.icon}
                    selected={prefs.interests.includes(i.label)}
                    onPress={() => toggleInterest(i.label)}
                  />
                ))}
              </View>
            </ScrollView>
          )}

          {step === 4 && (
            <ScrollView style={styles.stepInner} showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Departure date (optional)</Text>
              <Text style={[styles.fieldLabel, { fontWeight: '400', color: colors.gray[500], marginTop: -8 }]}>
                Helps us factor in weather, events, and pricing.
              </Text>

              {/* Month picker */}
              <Text style={[styles.fieldLabel, { marginTop: spacing.lg }]}>Month</Text>
              <View style={styles.chipWrap}>
                {MONTHS_SHORT.map((m, i) => (
                  <Chip
                    key={m}
                    label={m}
                    selected={prefs.startDate?.includes(`-${String(i + 1).padStart(2, '0')}-`) || false}
                    onPress={() => {
                      const year = new Date().getFullYear();
                      const monthNum = String(i + 1).padStart(2, '0');
                      setPrefs((p) => ({ ...p, startDate: `${year}-${monthNum}-15` }));
                    }}
                  />
                ))}
              </View>

              {/* Multi-destination legs */}
              {destinations.length > 1 && (
                <>
                  <Text style={[styles.fieldLabel, { marginTop: spacing.xl }]}>
                    Days per destination
                  </Text>
                  {destinations.map((leg, i) => (
                    <View key={leg.country} style={styles.legRow}>
                      <Text style={styles.legCountry}>{leg.country}</Text>
                      <View style={styles.legDaysControl}>
                        <TouchableOpacity
                          onPress={() => updateLegDays(i, leg.days - 1)}
                          style={styles.legBtn}
                        >
                          <Ionicons name="remove" size={18} color={colors.violet[600]} />
                        </TouchableOpacity>
                        <Text style={styles.legDays}>{leg.days}d</Text>
                        <TouchableOpacity
                          onPress={() => updateLegDays(i, leg.days + 1)}
                          style={styles.legBtn}
                        >
                          <Ionicons name="add" size={18} color={colors.violet[600]} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </>
              )}

              {/* Summary card */}
              <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Your Trip</Text>
                <SummaryRow icon="globe-outline" text={destinations.map((d) => d.country).join(' → ')} />
                <SummaryRow icon="time-outline" text={`${prefs.duration} · ${prefs.travelers}`} />
                <SummaryRow icon="wallet-outline" text={prefs.budget} />
                <SummaryRow icon="heart-outline" text={prefs.interests.join(', ')} />
                {prefs.startDate && (
                  <SummaryRow icon="calendar-outline" text={prefs.startDate} />
                )}
              </View>
            </ScrollView>
          )}
        </Animated.View>

        {/* Bottom action */}
        <View style={styles.bottomBar}>
          {step < 4 ? (
            <GradientButton
              title="Continue"
              onPress={goNext}
              disabled={!canProceed()}
            />
          ) : (
            <GradientButton
              title={generating ? 'Generating...' : 'Generate My Trip'}
              onPress={handleGenerate}
              loading={generating}
              variant="accent"
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function SummaryRow({
  icon,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
}) {
  return (
    <View style={styles.summaryRow}>
      <Ionicons name={icon} size={16} color={colors.violet[500]} />
      <Text style={styles.summaryText} numberOfLines={2}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  // Header
  header: {
    paddingTop: 60,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  headerTitle: {
    ...typography.bodyBold,
    color: colors.white,
  },
  progressRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  progressDot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  progressDotActive: {
    backgroundColor: colors.white,
  },
  stepTitle: {
    ...typography.h2,
    color: colors.white,
  },

  // Body
  bodyContainer: {
    flex: 1,
  },
  stepContent: {
    flex: 1,
  },
  stepInner: {
    flex: 1,
    padding: spacing.lg,
  },

  // Country picker
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray[50],
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 48,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.gray[900],
    marginLeft: spacing.sm,
  },
  countryList: {
    flex: 1,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    marginBottom: 4,
  },
  countryRowSelected: {
    backgroundColor: colors.violet[50],
  },
  countryFlag: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  countryName: {
    ...typography.body,
    color: colors.gray[800],
    flex: 1,
  },
  countryNameSelected: {
    fontWeight: '600',
    color: colors.violet[700],
  },
  popularBadge: {
    backgroundColor: colors.amber[100],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  popularText: {
    ...typography.small,
    color: colors.amber[600],
    fontWeight: '600',
  },

  // Fields
  fieldLabel: {
    ...typography.bodyBold,
    color: colors.gray[800],
    marginBottom: spacing.md,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },

  // Budget
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.gray[200],
    backgroundColor: colors.white,
  },
  budgetRowSelected: {
    borderColor: colors.violet[500],
    backgroundColor: colors.violet[50],
  },
  budgetIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  budgetIconSelected: {
    backgroundColor: colors.violet[600],
  },
  budgetIconText: {
    ...typography.bodyBold,
    color: colors.gray[600],
  },
  budgetLabel: {
    ...typography.body,
    color: colors.gray[800],
    flex: 1,
  },
  budgetLabelSelected: {
    fontWeight: '600',
    color: colors.violet[700],
  },

  // Summary
  summaryCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.gray[50],
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  summaryTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  summaryText: {
    ...typography.caption,
    color: colors.gray[600],
    flex: 1,
  },

  // Multi-dest legs
  legRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  legCountry: {
    ...typography.body,
    color: colors.gray[800],
    flex: 1,
  },
  legDaysControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  legBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.violet[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  legDays: {
    ...typography.bodyBold,
    color: colors.violet[600],
    width: 32,
    textAlign: 'center',
  },

  // Bottom bar
  bottomBar: {
    padding: spacing.lg,
    paddingBottom: 36,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
    backgroundColor: colors.white,
  },
});
