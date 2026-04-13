import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getInspiration } from '../../api/endpoints';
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
import type { RootStackParamList, InspireSuggestion, BudgetOption } from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'InspireMe'>;

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_OPTIONS = [3, 5, 7, 10, 14];
const BUDGETS: BudgetOption[] = ['Budget', 'Mid-Range', 'Luxury'];

export default function InspireMeScreen({ navigation }: Props) {
  const [budget, setBudget] = useState('Mid-Range');
  const [days, setDays] = useState(7);
  const [month, setMonth] = useState(MONTHS[new Date().getMonth()]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<InspireSuggestion[] | null>(null);

  const handleInspire = async () => {
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const suggestions = await getInspiration({ budget, days, month });
      setResults(suggestions);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get suggestions';
      Alert.alert('Oops', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[colors.amber[500], colors.pink[500], colors.violet[600]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Ionicons name="sparkles" size={20} color={colors.white} />
          <Text style={styles.headerTitle}>Inspire Me</Text>
        </View>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {!results ? (
          <>
            <Text style={styles.prompt}>
              I don't know where to go — surprise me!
            </Text>
            <Text style={styles.promptSub}>
              Set your constraints and AI will suggest 3 perfect destinations.
            </Text>

            {/* Budget */}
            <Text style={styles.label}>Budget</Text>
            <View style={styles.chipRow}>
              {BUDGETS.map((b) => (
                <Chip
                  key={b}
                  label={b}
                  selected={budget === b}
                  onPress={() => setBudget(b)}
                />
              ))}
            </View>

            {/* Days */}
            <Text style={styles.label}>Days</Text>
            <View style={styles.chipRow}>
              {DAY_OPTIONS.map((d) => (
                <Chip
                  key={d}
                  label={`${d} days`}
                  selected={days === d}
                  onPress={() => setDays(d)}
                />
              ))}
            </View>

            {/* Month */}
            <Text style={styles.label}>When?</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {MONTHS.map((m) => (
                <Chip
                  key={m}
                  label={m.slice(0, 3)}
                  selected={month === m}
                  onPress={() => setMonth(m)}
                />
              ))}
            </ScrollView>

            <GradientButton
              title={loading ? 'Finding places...' : 'Inspire Me'}
              onPress={handleInspire}
              loading={loading}
              variant="accent"
              style={{ marginTop: spacing.xl }}
            />
          </>
        ) : (
          <>
            <Text style={styles.resultsTitle}>
              Here are 3 places perfect for you
            </Text>
            <Text style={styles.resultsSub}>
              {days} days · {budget} · {month}
            </Text>

            {results.map((suggestion) => (
              <SuggestionCard key={suggestion.id} suggestion={suggestion} />
            ))}

            <GradientButton
              title="Try Different Options"
              onPress={() => setResults(null)}
              variant="outline"
              style={{ marginTop: spacing.md }}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}

function SuggestionCard({ suggestion }: { suggestion: InspireSuggestion }) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: suggestion.imageUrl }} style={styles.cardImage} />
      <View style={styles.cardContent}>
        <Text style={styles.cardDest}>{suggestion.destination}</Text>
        <Text style={styles.cardCountry}>{suggestion.country}</Text>
        <Text style={styles.cardReason}>{suggestion.reason}</Text>

        <View style={styles.cardTags}>
          {suggestion.bestFor.map((tag, i) => (
            <View key={i} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <View style={styles.cardMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="wallet-outline" size={14} color={colors.amber[600]} />
            <Text style={styles.metaText}>{suggestion.avgCost}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="cloud-outline" size={14} color={colors.violet[500]} />
            <Text style={styles.metaText}>{suggestion.weatherSummary}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.white,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  prompt: {
    ...typography.h2,
    color: colors.gray[900],
    marginBottom: spacing.xs,
  },
  promptSub: {
    ...typography.caption,
    color: colors.gray[500],
    marginBottom: spacing.xl,
  },
  label: {
    ...typography.bodyBold,
    color: colors.gray[800],
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },

  // Results
  resultsTitle: {
    ...typography.h2,
    color: colors.gray[900],
    marginBottom: spacing.xs,
  },
  resultsSub: {
    ...typography.caption,
    color: colors.violet[600],
    fontWeight: '600',
    marginBottom: spacing.lg,
  },

  // Suggestion card
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  cardImage: {
    width: '100%',
    height: 160,
  },
  cardContent: {
    padding: spacing.lg,
  },
  cardDest: {
    ...typography.h3,
    color: colors.gray[900],
  },
  cardCountry: {
    ...typography.small,
    color: colors.gray[500],
    marginBottom: spacing.sm,
  },
  cardReason: {
    ...typography.body,
    color: colors.gray[600],
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  cardTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: spacing.md,
  },
  tag: {
    backgroundColor: colors.violet[50],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  tagText: {
    ...typography.small,
    color: colors.violet[600],
    fontWeight: '600',
  },
  cardMeta: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...typography.small,
    color: colors.gray[600],
  },
});
