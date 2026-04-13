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
import { getTrips } from '../../api/endpoints';
import { colors, gradients, spacing, typography, radius, shadows } from '../../theme';
import type { RootStackParamList, TripPlan } from '../../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function TripsScreen() {
  const navigation = useNavigation<Nav>();
  const [trips, setTrips] = useState<TripPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTrips = useCallback(async () => {
    try {
      const data = await getTrips();
      setTrips(data);
    } catch {
      // Silently fail - empty state will show
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  const onRefresh = () => {
    setRefreshing(true);
    loadTrips();
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.violet[600]} />
      </View>
    );
  }

  if (trips.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <Ionicons name="map-outline" size={48} color={colors.violet[400]} />
        </View>
        <Text style={styles.emptyTitle}>No trips yet</Text>
        <Text style={styles.emptyText}>
          Take a photo of any landmark or destination to generate your first AI trip plan!
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Trips</Text>
        <Text style={styles.headerSubtitle}>{trips.length} adventures planned</Text>
      </View>

      <FlatList
        data={trips}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.violet[600]}
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.tripCard}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('TripPlan', { plan: item })}
          >
            {item.coverImageUri ? (
              <Image source={{ uri: item.coverImageUri }} style={styles.tripImage} />
            ) : (
              <LinearGradient
                colors={[...gradients.primary]}
                style={styles.tripImage}
              />
            )}
            <View style={styles.tripInfo}>
              <Text style={styles.tripTitle} numberOfLines={1}>{item.title}</Text>
              <View style={styles.tripMeta}>
                <Ionicons name="location-outline" size={14} color={colors.gray[400]} />
                <Text style={styles.tripMetaText}>{item.destination}</Text>
                <Ionicons name="time-outline" size={14} color={colors.gray[400]} />
                <Text style={styles.tripMetaText}>{item.duration}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.gray[300]} />
          </TouchableOpacity>
        )}
      />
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
  header: {
    paddingTop: 64,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.white,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.gray[900],
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.gray[500],
    marginTop: 2,
  },
  list: {
    padding: spacing.lg,
  },
  tripCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.sm,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  tripImage: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
  },
  tripInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  tripTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
  },
  tripMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  tripMetaText: {
    ...typography.small,
    color: colors.gray[500],
    marginRight: spacing.sm,
  },

  // Empty
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.gray[50],
    padding: spacing.xl,
  },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.violet[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.gray[800],
    marginBottom: spacing.sm,
  },
  emptyText: {
    ...typography.body,
    color: colors.gray[500],
    textAlign: 'center',
    maxWidth: 280,
  },
});
