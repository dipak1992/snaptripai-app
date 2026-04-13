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
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getTripHistory } from '../../api/endpoints';
import { colors, gradients, spacing, typography, radius, shadows } from '../../theme';
import type { RootStackParamList, TripHistoryEntry } from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'TripHistory'>;

const STATUS_CONFIG: Record<string, { color: string; icon: keyof typeof Ionicons.glyphMap; label: string }> = {
  draft: { color: colors.gray[400], icon: 'document-outline', label: 'Draft' },
  saved: { color: colors.violet[500], icon: 'bookmark', label: 'Saved' },
  completed: { color: '#22c55e', icon: 'checkmark-circle', label: 'Completed' },
};

const SOURCE_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  snap: 'camera-outline',
  plan: 'compass-outline',
  inspire: 'sparkles-outline',
};

export default function TripHistoryScreen({ navigation }: Props) {
  const [entries, setEntries] = useState<TripHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getTripHistory();
      setEntries(data);
    } catch {
      // empty state
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Group entries by month/year
  const groupedByMonth = entries.reduce<Record<string, TripHistoryEntry[]>>((acc, entry) => {
    const date = new Date(entry.createdAt);
    const key = `${date.toLocaleString('default', { month: 'long' })} ${date.getFullYear()}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(entry);
    return acc;
  }, {});

  const sections = Object.entries(groupedByMonth);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.violet[600]} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[...gradients.primary]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trip Timeline</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <FlatList
        data={sections}
        keyExtractor={([month]) => month}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.violet[600]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="time-outline" size={48} color={colors.gray[300]} />
            <Text style={styles.emptyTitle}>No trips yet</Text>
            <Text style={styles.emptyText}>Your travel history will appear here as you create trip plans.</Text>
          </View>
        }
        renderItem={({ item: [month, monthEntries] }) => (
          <View style={styles.monthSection}>
            <View style={styles.monthHeader}>
              <View style={styles.monthDot} />
              <Text style={styles.monthLabel}>{month}</Text>
              <Text style={styles.monthCount}>{monthEntries.length} trips</Text>
            </View>

            {monthEntries.map((entry) => {
              const status = STATUS_CONFIG[entry.status] || STATUS_CONFIG.draft;
              const sourceIcon = SOURCE_ICONS[entry.source] || 'document-outline';

              return (
                <TouchableOpacity
                  key={entry.id}
                  style={styles.entryCard}
                  activeOpacity={0.8}
                >
                  <View style={styles.timelineLine} />

                  {entry.coverImageUri ? (
                    <Image source={{ uri: entry.coverImageUri }} style={styles.entryImage} />
                  ) : (
                    <LinearGradient colors={[...gradients.primary]} style={styles.entryImage} />
                  )}

                  <View style={styles.entryContent}>
                    <Text style={styles.entryTitle} numberOfLines={1}>{entry.title}</Text>
                    <Text style={styles.entryDest}>{entry.destination}</Text>

                    <View style={styles.entryMeta}>
                      <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
                        <Ionicons name={status.icon} size={12} color={status.color} />
                        <Text style={[styles.statusText, { color: status.color }]}>
                          {status.label}
                        </Text>
                      </View>
                      <View style={styles.sourceBadge}>
                        <Ionicons name={sourceIcon} size={12} color={colors.gray[500]} />
                        <Text style={styles.sourceText}>
                          {entry.source === 'snap' ? 'Snap' : entry.source === 'plan' ? 'Planned' : 'Inspired'}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.entryDate}>
                      {new Date(entry.createdAt).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.white,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: 100,
  },

  // Month groups
  monthSection: {
    marginBottom: spacing.lg,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  monthDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.violet[500],
  },
  monthLabel: {
    ...typography.bodyBold,
    color: colors.gray[900],
    flex: 1,
  },
  monthCount: {
    ...typography.small,
    color: colors.gray[400],
  },

  // Entry card
  entryCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginLeft: 5,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  timelineLine: {
    position: 'absolute',
    left: -12,
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: colors.violet[100],
  },
  entryImage: {
    width: 64,
    height: 64,
    borderRadius: radius.sm,
  },
  entryContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  entryTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
  },
  entryDest: {
    ...typography.small,
    color: colors.gray[500],
    marginTop: 1,
  },
  entryMeta: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  statusText: {
    ...typography.small,
    fontWeight: '600',
    fontSize: 10,
  },
  sourceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sourceText: {
    ...typography.small,
    color: colors.gray[500],
    fontSize: 10,
  },
  entryDate: {
    ...typography.small,
    color: colors.gray[400],
    marginTop: 4,
    fontSize: 10,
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
    maxWidth: 260,
  },
});
