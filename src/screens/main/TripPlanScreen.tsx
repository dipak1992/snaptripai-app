import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { cacheTripPlan } from '../../utils/offlineStorage';
import { shareTripLink, shareTripAsPDF } from '../../utils/shareTrip';
import { openInMaps } from '../../utils/maps';
import { colors, gradients, spacing, typography, radius, shadows, screen } from '../../theme';
import type { RootStackParamList, TripDay, TripActivity } from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'TripPlan'>;

export default function TripPlanScreen({ route, navigation }: Props) {
  const { plan } = route.params;
  const scrollY = useRef(new Animated.Value(0)).current;

  // Cache trip for offline access
  useEffect(() => {
    cacheTripPlan(plan).catch(() => {});
  }, [plan]);

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const handleShareLink = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await shareTripLink(plan);
    } catch {
      Alert.alert('Share Failed', 'Could not share trip link.');
    }
  };

  const handleSharePDF = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await shareTripAsPDF(plan);
    } catch {
      Alert.alert('PDF Failed', 'Could not generate PDF.');
    }
  };

  const handleActivityMapPress = (activity: TripActivity) => {
    if (activity.location?.lat && activity.location?.lng) {
      openInMaps({
        lat: activity.location.lat,
        lng: activity.location.lng,
        label: activity.title,
        address: activity.location.address,
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* Sticky header on scroll */}
      <Animated.View style={[styles.stickyHeader, { opacity: headerOpacity }]}>
        <LinearGradient colors={[...gradients.primary]} style={styles.stickyGradient}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.stickyTitle} numberOfLines={1}>
            {plan.title}
          </Text>
          <TouchableOpacity onPress={handleShareLink}>
            <Ionicons name="share-outline" size={22} color={colors.white} />
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>

      <Animated.ScrollView
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero cover */}
        <View style={styles.heroContainer}>
          {plan.coverImageUri ? (
            <Image source={{ uri: plan.coverImageUri }} style={styles.heroImage} />
          ) : (
            <LinearGradient colors={[...gradients.hero]} style={styles.heroImage} />
          )}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.heroOverlay}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={22} color={colors.white} />
            </TouchableOpacity>

            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>{plan.title}</Text>
              <View style={styles.heroBadges}>
                <Badge icon="location-outline" text={plan.destination} />
                <Badge icon="time-outline" text={plan.duration} />
                {plan.bestTimeToVisit && (
                  <Badge icon="sunny-outline" text={plan.bestTimeToVisit} />
                )}
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Share bar */}
          <View style={styles.shareBar}>
            <TouchableOpacity style={styles.shareBtn} onPress={handleShareLink}>
              <Ionicons name="link-outline" size={18} color={colors.violet[600]} />
              <Text style={styles.shareBtnText}>Share Link</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareBtn} onPress={handleSharePDF}>
              <Ionicons name="document-outline" size={18} color={colors.violet[600]} />
              <Text style={styles.shareBtnText}>Export PDF</Text>
            </TouchableOpacity>
          </View>

          {/* Invite buddy */}
          <TouchableOpacity
            style={styles.inviteBuddyCard}
            onPress={() => navigation.navigate('CollaborativeTrip', { tripId: plan.id })}
            activeOpacity={0.7}
          >
            <View style={styles.inviteBuddyIcon}>
              <Ionicons name="people-outline" size={20} color={colors.violet[600]} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inviteBuddyTitle}>Invite a Travel Buddy</Text>
              <Text style={styles.inviteBuddyDesc}>Share and plan together</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.violet[400]} />
          </TouchableOpacity>

          {/* Summary */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <Text style={styles.summary}>{plan.summary}</Text>
          </View>

          {/* Budget */}
          {plan.estimatedBudget && (
            <View style={styles.card}>
              <View style={styles.budgetRow}>
                <View style={styles.budgetIcon}>
                  <Ionicons name="wallet-outline" size={22} color={colors.amber[600]} />
                </View>
                <View>
                  <Text style={styles.budgetLabel}>Estimated Budget</Text>
                  <Text style={styles.budgetValue}>
                    {plan.estimatedBudget.currency}{plan.estimatedBudget.low.toLocaleString()}
                    {' - '}
                    {plan.estimatedBudget.currency}{plan.estimatedBudget.high.toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Highlights */}
          {plan.highlights.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Highlights</Text>
              {plan.highlights.map((item, i) => (
                <View key={i} style={styles.highlightRow}>
                  <View style={styles.highlightDot} />
                  <Text style={styles.highlightText}>{item}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Day-by-day itinerary */}
          <Text style={[styles.sectionTitle, { marginTop: spacing.lg, marginBottom: spacing.md }]}>
            Itinerary
          </Text>
          {plan.days.map((day) => (
            <DayCard key={day.day} day={day} onActivityMapPress={handleActivityMapPress} />
          ))}

          <View style={{ height: 100 }} />
        </View>
      </Animated.ScrollView>
    </View>
  );
}

// ── Sub-components ────────────────────────────────────
function Badge({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.badge}>
      <Ionicons name={icon} size={14} color={colors.white} />
      <Text style={styles.badgeText}>{text}</Text>
    </View>
  );
}

function DayCard({
  day,
  onActivityMapPress,
}: {
  day: TripDay;
  onActivityMapPress: (a: TripActivity) => void;
}) {
  return (
    <View style={styles.dayCard}>
      <LinearGradient
        colors={[...gradients.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.dayHeader}
      >
        <Text style={styles.dayLabel}>Day {day.day}</Text>
        <Text style={styles.dayDate}>{day.date}</Text>
      </LinearGradient>

      <View style={styles.dayContent}>
        {day.activities.map((activity, i) => (
          <ActivityRow
            key={activity.id}
            activity={activity}
            isLast={i === day.activities.length - 1}
            onMapPress={() => onActivityMapPress(activity)}
          />
        ))}
      </View>
    </View>
  );
}

function ActivityRow({
  activity,
  isLast,
  onMapPress,
}: {
  activity: TripActivity;
  isLast: boolean;
  onMapPress: () => void;
}) {
  const iconName = (activity.icon as keyof typeof Ionicons.glyphMap) || 'pin-outline';
  const hasLocation = Boolean(activity.location?.lat && activity.location?.lng);

  return (
    <View style={styles.activityRow}>
      <View style={styles.activityTimeline}>
        <View style={styles.activityDot}>
          <Ionicons name={iconName} size={14} color={colors.violet[600]} />
        </View>
        {!isLast && <View style={styles.activityLine} />}
      </View>

      <View style={[styles.activityContent, isLast && { paddingBottom: 0 }]}>
        <Text style={styles.activityTime}>{activity.time}</Text>
        <Text style={styles.activityTitle}>{activity.title}</Text>
        <Text style={styles.activityDesc}>{activity.description}</Text>

        <View style={styles.activityFooter}>
          <View style={styles.activityDuration}>
            <Ionicons name="time-outline" size={12} color={colors.gray[400]} />
            <Text style={styles.activityDurationText}>{activity.duration}</Text>
          </View>
          {hasLocation && (
            <TouchableOpacity style={styles.mapButton} onPress={onMapPress}>
              <Ionicons name="navigate-outline" size={12} color={colors.violet[600]} />
              <Text style={styles.mapButtonText}>Open Map</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────
const HERO_HEIGHT = 340;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },

  // Sticky header
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  stickyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 56,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  stickyTitle: {
    ...typography.bodyBold,
    color: colors.white,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: spacing.md,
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroContent: {
    marginBottom: spacing.sm,
  },
  heroTitle: {
    ...typography.h1,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    gap: 4,
  },
  badgeText: {
    ...typography.small,
    color: colors.white,
  },

  // Content
  content: {
    padding: spacing.lg,
    marginTop: -spacing.lg,
  },

  // Share bar
  shareBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.violet[50],
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.violet[100],
  },
  shareBtnText: {
    ...typography.small,
    color: colors.violet[600],
    fontWeight: '600',
  },

  // Invite buddy
  inviteBuddyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.violet[50],
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.violet[100],
  },
  inviteBuddyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteBuddyTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
    fontSize: 14,
  },
  inviteBuddyDesc: {
    ...typography.small,
    color: colors.gray[500],
    fontSize: 12,
  },

  // Cards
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
    marginBottom: spacing.sm,
  },
  summary: {
    ...typography.body,
    color: colors.gray[600],
  },

  // Budget
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  budgetIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.amber[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetLabel: {
    ...typography.small,
    color: colors.gray[500],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  budgetValue: {
    ...typography.bodyBold,
    color: colors.gray[900],
  },

  // Highlights
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  highlightDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.violet[500],
    marginTop: 8,
  },
  highlightText: {
    ...typography.body,
    color: colors.gray[700],
    flex: 1,
  },

  // Day card
  dayCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadows.sm,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  dayLabel: {
    ...typography.bodyBold,
    color: colors.white,
  },
  dayDate: {
    ...typography.small,
    color: 'rgba(255,255,255,0.8)',
  },
  dayContent: {
    padding: spacing.lg,
  },

  // Activity
  activityRow: {
    flexDirection: 'row',
  },
  activityTimeline: {
    width: 32,
    alignItems: 'center',
  },
  activityDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.violet[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.violet[100],
    marginVertical: 4,
  },
  activityContent: {
    flex: 1,
    marginLeft: spacing.md,
    paddingBottom: spacing.lg,
  },
  activityTime: {
    ...typography.small,
    color: colors.violet[600],
    fontWeight: '700',
  },
  activityTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
    marginTop: 2,
  },
  activityDesc: {
    ...typography.caption,
    color: colors.gray[500],
    marginTop: 4,
  },
  activityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.md,
  },
  activityDuration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activityDurationText: {
    ...typography.small,
    color: colors.gray[400],
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.violet[50],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  mapButtonText: {
    ...typography.small,
    color: colors.violet[600],
    fontWeight: '600',
    fontSize: 11,
  },
});
