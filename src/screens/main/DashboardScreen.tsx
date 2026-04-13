import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useAuth } from '../../context/AuthContext';
import { getDashboard } from '../../api/endpoints';
import SectionHeader from '../../components/SectionHeader';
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
  MainTabParamList,
  DashboardData,
  DestinationSuggestion,
  ProductCard,
  TripPlan,
} from '../../types';

type RootNav = NativeStackNavigationProp<RootStackParamList>;
type TabNav = BottomTabNavigationProp<MainTabParamList>;

const CARD_WIDTH = screen.width * 0.7;

export default function DashboardScreen() {
  const rootNav = useNavigation<RootNav>();
  const tabNav = useNavigation<TabNav>();
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const result = await getDashboard();
      setData(result);
    } catch {
      // Show empty state on failure
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  const firstName = user?.name?.split(' ')[0] || 'Traveler';

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.violet[600]} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.violet[600]}
        />
      }
    >
      {/* ── Header ──────────────────────────────────── */}
      <LinearGradient
        colors={[...gradients.hero]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>
              {data?.greeting || `Hey ${firstName}!`}
            </Text>
            <Text style={styles.subGreeting}>Ready for your next adventure?</Text>
          </View>
          <TouchableOpacity
            style={styles.avatarSmall}
            onPress={() => tabNav.navigate('Profile')}
          >
            <Text style={styles.avatarSmallText}>
              {firstName[0]?.toUpperCase() || '?'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick stats */}
        {data?.stats && (
          <View style={styles.statsRow}>
            <StatBadge value={data.stats.tripsPlanned} label="Trips" icon="map-outline" />
            <StatBadge value={data.stats.countriesExplored} label="Countries" icon="globe-outline" />
            <StatBadge value={data.stats.photosSnapped} label="Snaps" icon="camera-outline" />
          </View>
        )}
      </LinearGradient>

      <View style={styles.content}>
        {/* ── Trip Credits Nudge ────────────────────── */}
        {user?.credits != null && user.credits > 0 && user.plan === 'free' && (
          <TouchableOpacity
            style={styles.creditsBar}
            onPress={() => tabNav.navigate('Camera')}
            activeOpacity={0.8}
          >
            <View style={styles.creditsBadge}>
              <Ionicons name="flash" size={16} color={colors.amber[600]} />
              <Text style={styles.creditsCount}>{user.credits}</Text>
            </View>
            <Text style={styles.creditsText}>
              credits left — plan a trip!
            </Text>
            <Ionicons name="chevron-forward" size={16} color={colors.violet[500]} />
          </TouchableOpacity>
        )}

        {/* ── Where to Next ─────────────────────────── */}
        {data?.whereToNext && data.whereToNext.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Where to next?" subtitle="AI-picked destinations for you" />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              decelerationRate="fast"
              snapToInterval={CARD_WIDTH + spacing.md}
            >
              {data.whereToNext.map((dest) => (
                <DestinationCard
                  key={dest.id}
                  item={dest}
                  onPress={() => tabNav.navigate('PlanYourWay')}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* ── Quick Actions ─────────────────────────── */}
        <View style={styles.section}>
          <SectionHeader title="Explore" />
          <View style={styles.actionsGrid}>
            <ActionCard
              icon="camera-outline"
              title="Snap Trip"
              subtitle="Photo → Trip Plan"
              gradient={gradients.primary}
              onPress={() => tabNav.navigate('Camera')}
            />
            <ActionCard
              icon="compass-outline"
              title="Plan Your Way"
              subtitle="Custom AI trip"
              gradient={[colors.amber[500], colors.pink[500]]}
              onPress={() => tabNav.navigate('PlanYourWay')}
            />
            <ActionCard
              icon="sparkles-outline"
              title="Inspire Me"
              subtitle="Surprise destinations"
              gradient={[colors.amber[500], colors.violet[600]]}
              onPress={() => rootNav.navigate('InspireMe')}
            />
            <ActionCard
              icon="trail-sign-outline"
              title="Himalayan Treks"
              subtitle="Curated treks"
              gradient={[colors.violet[500], colors.violet[800]]}
              onPress={() => rootNav.navigate('TrekList')}
            />
            <ActionCard
              icon="bookmark-outline"
              title="Saved Trips"
              subtitle="Your itineraries"
              gradient={[colors.pink[500], colors.violet[600]]}
              onPress={() => tabNav.navigate('Trips')}
            />
            <ActionCard
              icon="time-outline"
              title="Trip History"
              subtitle="Your timeline"
              gradient={[colors.gray[600], colors.gray[800]]}
              onPress={() => rootNav.navigate('TripHistory')}
            />
          </View>
        </View>

        {/* ── Recent Trips ──────────────────────────── */}
        {data?.recentTrips && data.recentTrips.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Recent Trips"
              actionLabel="See all"
              onAction={() => tabNav.navigate('Trips')}
            />
            {data.recentTrips.slice(0, 3).map((trip) => (
              <RecentTripRow
                key={trip.id}
                trip={trip}
                onPress={() => rootNav.navigate('TripPlan', { plan: trip })}
              />
            ))}
          </View>
        )}

        {/* ── Product Cards ─────────────────────────── */}
        {data?.featuredProducts && data.featuredProducts.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Featured" />
            {data.featuredProducts.map((product) => (
              <ProductRow key={product.id} product={product} />
            ))}
          </View>
        )}

        <View style={{ height: 32 }} />
      </View>
    </ScrollView>
  );
}

// ── Sub-components ────────────────────────────────────

function StatBadge({
  value,
  label,
  icon,
}: {
  value: number;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.statBadge}>
      <Ionicons name={icon} size={18} color="rgba(255,255,255,0.9)" />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function DestinationCard({
  item,
  onPress,
}: {
  item: DestinationSuggestion;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.destCard}>
      <Image source={{ uri: item.imageUrl }} style={styles.destImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.65)']}
        style={styles.destOverlay}
      >
        <Text style={styles.destName}>{item.name}</Text>
        <Text style={styles.destCountry}>{item.country}</Text>
        {item.tagline && (
          <Text style={styles.destTagline} numberOfLines={1}>
            {item.tagline}
          </Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

function ActionCard({
  icon,
  title,
  subtitle,
  gradient,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  gradient: readonly [string, string] | readonly [string, string, string];
  onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.actionCard}>
      <LinearGradient
        colors={[...gradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.actionGradient}
      >
        <View style={styles.actionIconCircle}>
          <Ionicons name={icon} size={22} color={colors.white} />
        </View>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function RecentTripRow({
  trip,
  onPress,
}: {
  trip: TripPlan;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.recentRow}>
      {trip.coverImageUri ? (
        <Image source={{ uri: trip.coverImageUri }} style={styles.recentImage} />
      ) : (
        <LinearGradient colors={[...gradients.primary]} style={styles.recentImage} />
      )}
      <View style={styles.recentInfo}>
        <Text style={styles.recentTitle} numberOfLines={1}>
          {trip.title}
        </Text>
        <View style={styles.recentMeta}>
          <Ionicons name="location-outline" size={13} color={colors.gray[400]} />
          <Text style={styles.recentMetaText}>{trip.destination}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.gray[300]} />
    </TouchableOpacity>
  );
}

function ProductRow({ product }: { product: ProductCard }) {
  return (
    <TouchableOpacity activeOpacity={0.8} style={styles.productRow}>
      <View style={[styles.productIcon, { backgroundColor: product.color + '20' }]}>
        <Ionicons
          name={(product.icon as keyof typeof Ionicons.glyphMap) || 'star-outline'}
          size={22}
          color={product.color}
        />
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productTitle}>{product.title}</Text>
        <Text style={styles.productDesc} numberOfLines={1}>
          {product.description}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.gray[300]} />
    </TouchableOpacity>
  );
}

// ── Styles ────────────────────────────────────────────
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

  // Header
  header: {
    paddingTop: 64,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.h2,
    color: colors.white,
  },
  subGreeting: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  avatarSmall: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSmallText: {
    ...typography.bodyBold,
    color: colors.white,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
  },
  statBadge: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    ...typography.h3,
    color: colors.white,
  },
  statLabel: {
    ...typography.small,
    color: 'rgba(255,255,255,0.7)',
  },

  // Credits bar
  creditsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.amber[50],
    borderRadius: radius.md,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.amber[200],
  },
  creditsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.amber[100],
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  creditsCount: {
    ...typography.bodyBold,
    color: colors.amber[700],
    fontSize: 14,
  },
  creditsText: {
    ...typography.small,
    color: colors.gray[600],
    flex: 1,
    marginLeft: spacing.sm,
  },

  // Content
  content: {
    paddingTop: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  horizontalList: {
    paddingRight: spacing.lg,
    gap: spacing.md,
  },

  // Destination cards
  destCard: {
    width: CARD_WIDTH,
    height: 200,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  destImage: {
    width: '100%',
    height: '100%',
  },
  destOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  destName: {
    ...typography.h3,
    color: colors.white,
  },
  destCountry: {
    ...typography.small,
    color: 'rgba(255,255,255,0.8)',
  },
  destTagline: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },

  // Action grid
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  actionCard: {
    width: (screen.width - spacing.lg * 2 - spacing.md) / 2,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadows.sm,
  },
  actionGradient: {
    padding: spacing.md,
    height: 120,
    justifyContent: 'space-between',
  },
  actionIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: {
    ...typography.bodyBold,
    color: colors.white,
  },
  actionSubtitle: {
    ...typography.small,
    color: 'rgba(255,255,255,0.8)',
    marginTop: -2,
  },

  // Recent trips
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  recentImage: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
  },
  recentInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  recentTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
  },
  recentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  recentMetaText: {
    ...typography.small,
    color: colors.gray[500],
  },

  // Product cards
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  productIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  productTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
  },
  productDesc: {
    ...typography.small,
    color: colors.gray[500],
    marginTop: 2,
  },
});
