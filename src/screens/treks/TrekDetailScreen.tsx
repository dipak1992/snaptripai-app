import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getTrekById } from '../../api/endpoints';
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
import type { RootStackParamList, TrekDetail, TrekItineraryDay, TrekFAQ, TrekPermit } from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'TrekDetail'>;

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: '#22c55e',
  Moderate: '#f59e0b',
  Difficult: '#ef4444',
  Extreme: '#dc2626',
};

export default function TrekDetailScreen({ route, navigation }: Props) {
  const { trekId } = route.params;
  const [trek, setTrek] = useState<TrekDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await getTrekById(trekId);
        setTrek(data);
      } catch {
        Alert.alert('Error', 'Failed to load trek details');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    })();
  }, [trekId, navigation]);

  if (loading || !trek) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.violet[600]} />
      </View>
    );
  }

  const diffColor = DIFFICULTY_COLORS[trek.difficulty] || colors.gray[500];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.heroContainer}>
          <Image source={{ uri: trek.imageUrl }} style={styles.heroImage} />
          <LinearGradient
            colors={['rgba(0,0,0,0.2)', 'rgba(0,0,0,0.75)']}
            style={styles.heroOverlay}
          >
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={22} color={colors.white} />
            </TouchableOpacity>

            <View>
              <View style={styles.heroBadges}>
                <View style={[styles.diffBadge, { backgroundColor: diffColor }]}>
                  <Text style={styles.diffText}>{trek.difficulty}</Text>
                </View>
                {trek.rating > 0 && (
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={13} color={colors.amber[400]} />
                    <Text style={styles.ratingVal}>
                      {trek.rating.toFixed(1)} ({trek.reviewCount})
                    </Text>
                  </View>
                )}
              </View>
              <Text style={styles.heroTitle}>{trek.name}</Text>
              <Text style={styles.heroRegion}>
                {trek.region}, {trek.country}
              </Text>
            </View>
          </LinearGradient>
        </View>

        {/* Quick stats */}
        <View style={styles.statsBar}>
          <StatItem icon="time-outline" label="Duration" value={trek.duration} />
          <View style={styles.statDivider} />
          <StatItem icon="trending-up-outline" label="Max Alt." value={trek.maxAltitude} />
          <View style={styles.statDivider} />
          <StatItem icon="walk-outline" label="Distance" value={trek.distance} />
          <View style={styles.statDivider} />
          <StatItem icon="sunny-outline" label="Season" value={trek.bestSeason} />
        </View>

        <View style={styles.content}>
          {/* Overview */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <Text style={styles.bodyText}>{trek.overview || trek.description}</Text>
          </View>

          {/* Highlights */}
          {trek.highlights.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Highlights</Text>
              {trek.highlights.map((h, i) => (
                <View key={i} style={styles.highlightRow}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.violet[500]} />
                  <Text style={styles.highlightText}>{h}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Itinerary */}
          {trek.itinerary && trek.itinerary.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Day-by-Day Itinerary</Text>
              {trek.itinerary.map((day) => (
                <ItineraryDayRow key={day.day} day={day} />
              ))}
            </View>
          )}

          {/* Includes / Excludes */}
          <View style={styles.rowCards}>
            {trek.includes && trek.includes.length > 0 && (
              <View style={[styles.card, styles.halfCard]}>
                <Text style={styles.sectionTitleSmall}>Includes</Text>
                {trek.includes.map((item, i) => (
                  <IncExRow key={i} text={item} included />
                ))}
              </View>
            )}
            {trek.excludes && trek.excludes.length > 0 && (
              <View style={[styles.card, styles.halfCard]}>
                <Text style={styles.sectionTitleSmall}>Excludes</Text>
                {trek.excludes.map((item, i) => (
                  <IncExRow key={i} text={item} included={false} />
                ))}
              </View>
            )}
          </View>

          {/* Essential Gear */}
          {trek.essentialGear && trek.essentialGear.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Essential Gear</Text>
              <View style={styles.gearGrid}>
                {trek.essentialGear.map((g, i) => (
                  <View key={i} style={styles.gearChip}>
                    <Ionicons name="bag-check-outline" size={14} color={colors.violet[600]} />
                    <Text style={styles.gearText}>{g}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* FAQs */}
          {trek.faqs && trek.faqs.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>FAQs</Text>
              {trek.faqs.map((faq, i) => (
                <FAQItem
                  key={i}
                  faq={faq}
                  expanded={expandedFaq === i}
                  onToggle={() => setExpandedFaq(expandedFaq === i ? null : i)}
                />
              ))}
            </View>
          )}

          {/* Permits */}
          {trek.permits && trek.permits.length > 0 && (
            <View style={styles.card}>
              <View style={styles.permitHeader}>
                <Ionicons name="document-text" size={20} color={colors.amber[600]} />
                <Text style={styles.sectionTitle}>Required Permits</Text>
              </View>
              {trek.permits.map((permit, i) => (
                <View key={i} style={styles.permitCard}>
                  <View style={styles.permitInfo}>
                    <Text style={styles.permitName}>{permit.name}</Text>
                    <Text style={styles.permitDesc}>{permit.description}</Text>
                    <View style={styles.permitMeta}>
                      <Text style={styles.permitCost}>{permit.cost}</Text>
                      <Text style={styles.permitFor}>for {permit.requiredFor}</Text>
                    </View>
                  </View>
                  {permit.applyUrl && (
                    <TouchableOpacity
                      style={styles.permitApplyBtn}
                      onPress={() => Linking.openURL(permit.applyUrl!)}
                    >
                      <Ionicons name="open-outline" size={16} color={colors.violet[600]} />
                      <Text style={styles.permitApplyText}>Apply</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Price */}
          {trek.priceFrom != null && (
            <View style={styles.priceCard}>
              <View>
                <Text style={styles.priceLabel}>Starting from</Text>
                <Text style={styles.priceValue}>
                  {trek.currency || '$'}{trek.priceFrom.toLocaleString()}
                </Text>
                <Text style={styles.pricePer}>per person</Text>
              </View>
              <GradientButton
                title="Inquire Now"
                onPress={() => Alert.alert('Coming Soon', 'Booking feature coming soon!')}
                style={{ width: 140 }}
              />
            </View>
          )}

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </View>
  );
}

// ── Sub-components ────────────────────────────────────

function StatItem({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.statItem}>
      <Ionicons name={icon} size={18} color={colors.violet[500]} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ItineraryDayRow({ day }: { day: TrekItineraryDay }) {
  return (
    <View style={styles.itinRow}>
      <View style={styles.itinDot}>
        <View style={styles.itinDotInner} />
      </View>
      <View style={styles.itinContent}>
        <Text style={styles.itinDayLabel}>Day {day.day}</Text>
        <Text style={styles.itinTitle}>{day.title}</Text>
        <Text style={styles.itinDesc}>{day.description}</Text>
        <View style={styles.itinMeta}>
          {day.altitude && (
            <Text style={styles.itinMetaText}>Alt: {day.altitude}</Text>
          )}
          {day.distance && (
            <Text style={styles.itinMetaText}>Dist: {day.distance}</Text>
          )}
          {day.accommodation && (
            <Text style={styles.itinMetaText}>{day.accommodation}</Text>
          )}
        </View>
      </View>
    </View>
  );
}

function IncExRow({ text, included }: { text: string; included: boolean }) {
  return (
    <View style={styles.incRow}>
      <Ionicons
        name={included ? 'checkmark' : 'close'}
        size={16}
        color={included ? '#22c55e' : colors.gray[400]}
      />
      <Text style={styles.incText}>{text}</Text>
    </View>
  );
}

function FAQItem({
  faq,
  expanded,
  onToggle,
}: {
  faq: TrekFAQ;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <TouchableOpacity onPress={onToggle} activeOpacity={0.7} style={styles.faqItem}>
      <View style={styles.faqHeader}>
        <Text style={styles.faqQuestion}>{faq.question}</Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.gray[400]}
        />
      </View>
      {expanded && <Text style={styles.faqAnswer}>{faq.answer}</Text>}
    </TouchableOpacity>
  );
}

// ── Styles ────────────────────────────────────────────
const HERO_HEIGHT = 300;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.gray[50],
  },

  // Hero
  heroContainer: {
    height: HERO_HEIGHT,
  },
  heroImage: {
    width: screen.width,
    height: HERO_HEIGHT,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: spacing.lg,
    paddingTop: 56,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadges: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  diffBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  diffText: {
    ...typography.small,
    color: colors.white,
    fontWeight: '700',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  ratingVal: {
    ...typography.small,
    color: colors.white,
  },
  heroTitle: {
    ...typography.h1,
    color: colors.white,
  },
  heroRegion: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },

  // Stats bar
  statsBar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: -20,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadows.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.gray[200],
  },
  statValue: {
    ...typography.small,
    fontWeight: '700',
    color: colors.gray[900],
  },
  statLabel: {
    ...typography.small,
    color: colors.gray[500],
    fontSize: 10,
  },

  // Content
  content: {
    padding: spacing.lg,
    paddingTop: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.gray[900],
    marginBottom: spacing.md,
  },
  sectionTitleSmall: {
    ...typography.bodyBold,
    color: colors.gray[900],
    marginBottom: spacing.sm,
  },
  bodyText: {
    ...typography.body,
    color: colors.gray[600],
    lineHeight: 24,
  },

  // Highlights
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  highlightText: {
    ...typography.body,
    color: colors.gray[700],
    flex: 1,
  },

  // Itinerary
  itinRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  itinDot: {
    width: 24,
    alignItems: 'center',
    paddingTop: 4,
  },
  itinDotInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.violet[500],
  },
  itinContent: {
    flex: 1,
    marginLeft: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  itinDayLabel: {
    ...typography.small,
    color: colors.violet[600],
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  itinTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
    marginTop: 2,
  },
  itinDesc: {
    ...typography.caption,
    color: colors.gray[500],
    marginTop: 4,
  },
  itinMeta: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  itinMetaText: {
    ...typography.small,
    color: colors.gray[400],
  },

  // Includes / Excludes
  rowCards: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfCard: {
    flex: 1,
  },
  incRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 6,
  },
  incText: {
    ...typography.caption,
    color: colors.gray[600],
    flex: 1,
  },

  // Gear
  gearGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  gearChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.violet[50],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  gearText: {
    ...typography.small,
    color: colors.violet[700],
    fontWeight: '600',
  },

  // FAQ
  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
    paddingVertical: spacing.md,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    ...typography.bodyBold,
    color: colors.gray[800],
    flex: 1,
    marginRight: spacing.sm,
  },
  faqAnswer: {
    ...typography.caption,
    color: colors.gray[600],
    marginTop: spacing.sm,
    lineHeight: 20,
  },

  // Permits
  permitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  permitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  permitInfo: {
    flex: 1,
  },
  permitName: {
    ...typography.bodyBold,
    color: colors.gray[900],
  },
  permitDesc: {
    ...typography.caption,
    color: colors.gray[500],
    marginTop: 2,
  },
  permitMeta: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 4,
  },
  permitCost: {
    ...typography.small,
    fontWeight: '700',
    color: colors.amber[600],
  },
  permitFor: {
    ...typography.small,
    color: colors.gray[400],
  },
  permitApplyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.violet[50],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  permitApplyText: {
    ...typography.small,
    fontWeight: '600',
    color: colors.violet[600],
  },

  // Price
  priceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadows.md,
  },
  priceLabel: {
    ...typography.small,
    color: colors.gray[500],
  },
  priceValue: {
    ...typography.h2,
    color: colors.violet[600],
  },
  pricePer: {
    ...typography.small,
    color: colors.gray[400],
  },
});
