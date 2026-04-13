import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getTreks } from '../../api/endpoints';
import {
  colors,
  gradients,
  spacing,
  typography,
  radius,
  shadows,
  screen,
} from '../../theme';
import type { RootStackParamList, Trek } from '../../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: '#22c55e',
  Moderate: '#f59e0b',
  Difficult: '#ef4444',
  Extreme: '#dc2626',
};

export default function TrekListScreen() {
  const navigation = useNavigation<Nav>();
  const [treks, setTreks] = useState<Trek[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTreks = useCallback(async () => {
    try {
      const data = await getTreks();
      setTreks(data);
    } catch {
      // empty state
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTreks();
  }, [loadTreks]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.violet[600]} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[colors.violet[700], colors.violet[900]]}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Ionicons name="trail-sign" size={22} color={colors.amber[400]} />
          <Text style={styles.headerTitle}>Himalayan Treks</Text>
        </View>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <FlatList
        data={treks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); loadTreks(); }}
            tintColor={colors.violet[600]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="trail-sign-outline" size={48} color={colors.gray[300]} />
            <Text style={styles.emptyTitle}>No treks available</Text>
            <Text style={styles.emptyText}>Check back soon for curated Himalayan treks!</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TrekCard
            trek={item}
            onPress={() => navigation.navigate('TrekDetail', { trekId: item.id })}
          />
        )}
      />
    </View>
  );
}

function TrekCard({ trek, onPress }: { trek: Trek; onPress: () => void }) {
  const diffColor = DIFFICULTY_COLORS[trek.difficulty] || colors.gray[500];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.card}>
      <Image source={{ uri: trek.imageUrl }} style={styles.cardImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.7)']}
        style={styles.cardOverlay}
      >
        <View style={styles.cardBadges}>
          <View style={[styles.diffBadge, { backgroundColor: diffColor }]}>
            <Text style={styles.diffText}>{trek.difficulty}</Text>
          </View>
          {trek.rating > 0 && (
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={12} color={colors.amber[400]} />
              <Text style={styles.ratingText}>{trek.rating.toFixed(1)}</Text>
            </View>
          )}
        </View>
      </LinearGradient>

      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={1}>{trek.name}</Text>
        <Text style={styles.cardRegion}>{trek.region}, {trek.country}</Text>

        <View style={styles.cardMeta}>
          <MetaItem icon="time-outline" text={trek.duration} />
          <MetaItem icon="trending-up-outline" text={trek.maxAltitude} />
          <MetaItem icon="walk-outline" text={trek.distance} />
        </View>

        {trek.priceFrom != null && (
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>From </Text>
            <Text style={styles.priceValue}>
              {trek.currency || '$'}{trek.priceFrom.toLocaleString()}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

function MetaItem({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.metaItem}>
      <Ionicons name={icon} size={14} color={colors.gray[400]} />
      <Text style={styles.metaText}>{text}</Text>
    </View>
  );
}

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

  // List
  list: {
    padding: spacing.lg,
    paddingBottom: 100,
  },

  // Card
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  cardImage: {
    width: '100%',
    height: 180,
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    height: 180,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  cardBadges: {
    flexDirection: 'row',
    gap: spacing.sm,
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
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  ratingText: {
    ...typography.small,
    color: colors.white,
    fontWeight: '600',
  },
  cardContent: {
    padding: spacing.md,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.gray[900],
  },
  cardRegion: {
    ...typography.caption,
    color: colors.gray[500],
    marginTop: 2,
  },
  cardMeta: {
    flexDirection: 'row',
    marginTop: spacing.md,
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
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  priceLabel: {
    ...typography.caption,
    color: colors.gray[500],
  },
  priceValue: {
    ...typography.h3,
    color: colors.violet[600],
  },

  // Empty
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.gray[700],
  },
  emptyText: {
    ...typography.caption,
    color: colors.gray[500],
    textAlign: 'center',
  },
});
