import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Share,
  Animated,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getTripById, shareTrip } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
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
  TripPlan,
  SharedTrip,
  TripCollaborator,
  TripDay,
} from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'CollaborativeTrip'>;

export default function CollaborativeTripScreen({ route, navigation }: Props) {
  const { tripId } = route.params;
  const { user } = useAuth();

  const [trip, setTrip] = useState<TripPlan | null>(null);
  const [shared, setShared] = useState<SharedTrip | null>(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedAnim] = useState(new Animated.Value(0));
  const [activeTab, setActiveTab] = useState<'itinerary' | 'collaborators'>('itinerary');

  const loadTrip = useCallback(async () => {
    try {
      const [tripData, sharedData] = await Promise.all([
        getTripById(tripId),
        shareTrip(tripId).catch(() => null),
      ]);
      setTrip(tripData);
      if (sharedData) setShared(sharedData);
    } catch {
      Alert.alert('Error', 'Could not load trip details.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tripId]);

  useEffect(() => {
    loadTrip();
  }, [loadTrip]);

  const onRefresh = () => {
    setRefreshing(true);
    loadTrip();
  };

  // Generate a share link if one doesn't exist yet
  const handleGenerateShareLink = async () => {
    setSharing(true);
    try {
      const result = await shareTrip(tripId);
      setShared(result);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Alert.alert('Error', 'Could not generate a share link.');
    } finally {
      setSharing(false);
    }
  };

  // Copy share link to clipboard
  const handleCopyLink = async () => {
    if (!shared?.shareUrl) return;
    await Clipboard.setStringAsync(shared.shareUrl);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Flash "Copied!" animation
    Animated.sequence([
      Animated.timing(copiedAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1500),
      Animated.timing(copiedAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  };

  // Send invite via native share sheet
  const handleInvite = async () => {
    if (!shared?.shareUrl || !trip) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await Share.share({
        title: `Join my trip: ${trip.title}`,
        message: `Hey! Check out this trip plan I made on SnapTrip AI — ${trip.title} in ${trip.destination}.\n\n${shared.shareUrl}`,
      });
    } catch {
      // User cancelled — no action needed
    }
  };

  // ── Loading state ───────────────────────────────────
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.violet[600]} />
        <Text style={styles.loadingText}>Loading trip...</Text>
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.gray[400]} />
        <Text style={styles.loadingText}>Trip not found</Text>
        <GradientButton title="Go Back" onPress={() => navigation.goBack()} style={{ marginTop: spacing.lg }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* ── Header ─────────────────────────────── */}
      <LinearGradient colors={[...gradients.primary]} style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {trip.title}
          </Text>
          <View style={styles.headerBadge}>
            <Ionicons name="people-outline" size={12} color={colors.white} />
            <Text style={styles.headerBadgeText}>
              {shared?.collaborators?.length || 1} {(shared?.collaborators?.length || 1) === 1 ? 'person' : 'people'}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('TripPlan', { plan: trip })}>
          <Ionicons name="expand-outline" size={22} color={colors.white} />
        </TouchableOpacity>
      </LinearGradient>

      {/* ── Share Link Card ─────────────────────── */}
      {!shared ? (
        <View style={styles.shareCta}>
          <View style={styles.shareCtaIconWrap}>
            <LinearGradient colors={[...gradients.primary]} style={styles.shareCtaIcon}>
              <Ionicons name="link-outline" size={28} color={colors.white} />
            </LinearGradient>
          </View>
          <Text style={styles.shareCtaTitle}>Invite your travel buddy</Text>
          <Text style={styles.shareCtaDesc}>
            Generate a shareable link so friends and family can view this trip plan and get inspired.
          </Text>
          <GradientButton
            title={sharing ? 'Generating...' : 'Create Share Link'}
            onPress={handleGenerateShareLink}
            loading={sharing}
            style={{ marginTop: spacing.md }}
          />
        </View>
      ) : (
        <View style={styles.shareLinkCard}>
          <View style={styles.shareLinkRow}>
            <View style={styles.shareLinkIconWrap}>
              <Ionicons name="link" size={18} color={colors.violet[600]} />
            </View>
            <Text style={styles.shareLinkUrl} numberOfLines={1}>
              {shared.shareUrl}
            </Text>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopyLink}>
              <Ionicons name="copy-outline" size={16} color={colors.violet[600]} />
              <Text style={styles.copyBtnText}>Copy</Text>
            </TouchableOpacity>
          </View>

          {/* Copied toast */}
          <Animated.View
            style={[
              styles.copiedToast,
              {
                opacity: copiedAnim,
                transform: [{ translateY: copiedAnim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
              },
            ]}
            pointerEvents="none"
          >
            <Ionicons name="checkmark-circle" size={14} color={colors.violet[600]} />
            <Text style={styles.copiedToastText}>Link copied!</Text>
          </Animated.View>

          <View style={styles.shareActions}>
            <TouchableOpacity style={styles.shareActionBtn} onPress={handleInvite}>
              <LinearGradient
                colors={[...gradients.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.shareActionGradient}
              >
                <Ionicons name="paper-plane-outline" size={18} color={colors.white} />
                <Text style={styles.shareActionText}>Invite Travel Buddy</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ── Tab switcher ───────────────────────── */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'itinerary' && styles.tabActive]}
          onPress={() => setActiveTab('itinerary')}
        >
          <Ionicons
            name="map-outline"
            size={16}
            color={activeTab === 'itinerary' ? colors.violet[600] : colors.gray[400]}
          />
          <Text style={[styles.tabText, activeTab === 'itinerary' && styles.tabTextActive]}>
            Itinerary
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'collaborators' && styles.tabActive]}
          onPress={() => setActiveTab('collaborators')}
        >
          <Ionicons
            name="people-outline"
            size={16}
            color={activeTab === 'collaborators' ? colors.violet[600] : colors.gray[400]}
          />
          <Text style={[styles.tabText, activeTab === 'collaborators' && styles.tabTextActive]}>
            People ({shared?.collaborators?.length || 1})
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Content ────────────────────────────── */}
      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={styles.scrollInner}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.violet[600]} />}
      >
        {activeTab === 'itinerary' ? (
          <ItineraryTab trip={trip} />
        ) : (
          <CollaboratorsTab
            collaborators={shared?.collaborators || []}
            currentUserId={user?.id}
            onInvite={shared ? handleInvite : handleGenerateShareLink}
            shareReady={!!shared}
          />
        )}
      </ScrollView>
    </View>
  );
}

// ── Itinerary Tab ─────────────────────────────────────
function ItineraryTab({ trip }: { trip: TripPlan }) {
  return (
    <View>
      {/* Trip summary card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <SummaryBadge icon="location-outline" label={trip.destination} />
          <SummaryBadge icon="time-outline" label={trip.duration} />
          {trip.bestTimeToVisit && <SummaryBadge icon="sunny-outline" label={trip.bestTimeToVisit} />}
        </View>
        <Text style={styles.summaryText}>{trip.summary}</Text>
      </View>

      {/* Budget */}
      {trip.estimatedBudget && (
        <View style={styles.budgetCard}>
          <View style={styles.budgetIconCircle}>
            <Ionicons name="wallet-outline" size={20} color={colors.amber[600]} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.budgetLabel}>Estimated Budget</Text>
            <Text style={styles.budgetValue}>
              {trip.estimatedBudget.currency}{trip.estimatedBudget.low.toLocaleString()}
              {' – '}
              {trip.estimatedBudget.currency}{trip.estimatedBudget.high.toLocaleString()}
            </Text>
          </View>
        </View>
      )}

      {/* Compact day cards */}
      {trip.days.map((day) => (
        <CompactDayCard key={day.day} day={day} />
      ))}

      <View style={{ height: 40 }} />
    </View>
  );
}

function SummaryBadge({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={styles.sBadge}>
      <Ionicons name={icon} size={14} color={colors.violet[600]} />
      <Text style={styles.sBadgeText}>{label}</Text>
    </View>
  );
}

function CompactDayCard({ day }: { day: TripDay }) {
  return (
    <View style={styles.compactDay}>
      <View style={styles.compactDayHeader}>
        <View style={styles.compactDayDot}>
          <Text style={styles.compactDayNum}>{day.day}</Text>
        </View>
        <Text style={styles.compactDayDate}>{day.date}</Text>
      </View>
      {day.activities.map((activity) => {
        const iconName = (activity.icon as keyof typeof Ionicons.glyphMap) || 'pin-outline';
        return (
          <View key={activity.id} style={styles.compactActivity}>
            <Ionicons name={iconName} size={14} color={colors.gray[400]} style={{ marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.compactActivityTitle}>
                {activity.time} — {activity.title}
              </Text>
              <Text style={styles.compactActivityDesc} numberOfLines={2}>
                {activity.description}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ── Collaborators Tab ─────────────────────────────────
function CollaboratorsTab({
  collaborators,
  currentUserId,
  onInvite,
  shareReady,
}: {
  collaborators: TripCollaborator[];
  currentUserId?: string;
  onInvite: () => void;
  shareReady: boolean;
}) {
  return (
    <View>
      {/* Collaborator list */}
      {collaborators.length > 0 ? (
        collaborators.map((c) => (
          <View key={c.userId} style={styles.collabRow}>
            <View style={[styles.collabAvatar, c.role === 'owner' && styles.collabAvatarOwner]}>
              <Text style={styles.collabAvatarText}>
                {c.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.collabName}>
                {c.name}
                {c.userId === currentUserId ? ' (You)' : ''}
              </Text>
              <Text style={styles.collabRole}>
                {c.role === 'owner' ? 'Trip Owner' : 'Viewer'}
              </Text>
            </View>
            {c.role === 'owner' && (
              <View style={styles.ownerBadge}>
                <Ionicons name="star" size={10} color={colors.amber[600]} />
                <Text style={styles.ownerBadgeText}>Owner</Text>
              </View>
            )}
          </View>
        ))
      ) : (
        <View style={styles.emptyCollab}>
          <View style={styles.emptyCollabIcon}>
            <Ionicons name="people-outline" size={32} color={colors.gray[300]} />
          </View>
          <Text style={styles.emptyCollabTitle}>Just you so far</Text>
          <Text style={styles.emptyCollabDesc}>
            Invite friends or family to view this trip plan and start dreaming together.
          </Text>
        </View>
      )}

      {/* Invite card */}
      <TouchableOpacity style={styles.inviteCard} onPress={onInvite} activeOpacity={0.7}>
        <LinearGradient
          colors={[colors.violet[50], colors.pink[50]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.inviteCardInner}
        >
          <View style={styles.inviteIconCircle}>
            <Ionicons name="person-add-outline" size={22} color={colors.violet[600]} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.inviteTitle}>
              {shareReady ? 'Send Another Invite' : 'Create Invite Link'}
            </Text>
            <Text style={styles.inviteDesc}>
              {shareReady
                ? 'Share via messages, email, or any app'
                : 'Generate a link your travel buddies can open'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.violet[400]} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Info note */}
      <View style={styles.infoNote}>
        <Ionicons name="information-circle-outline" size={16} color={colors.gray[400]} />
        <Text style={styles.infoNoteText}>
          People with the link can view the full itinerary, budget, and highlights — but only you can edit the plan.
        </Text>
      </View>

      <View style={{ height: 40 }} />
    </View>
  );
}

// ── Styles ────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.gray[50],
  },
  loadingText: {
    ...typography.caption,
    color: colors.gray[500],
    marginTop: spacing.md,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 56,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    ...typography.bodyBold,
    color: colors.white,
    fontSize: 16,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  headerBadgeText: {
    ...typography.small,
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
  },

  // Share CTA (no link yet)
  shareCta: {
    margin: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.md,
  },
  shareCtaIconWrap: {
    marginBottom: spacing.md,
  },
  shareCtaIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareCtaTitle: {
    ...typography.h3,
    color: colors.gray[900],
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  shareCtaDesc: {
    ...typography.caption,
    color: colors.gray[500],
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 20,
  },

  // Share link card (link exists)
  shareLinkCard: {
    margin: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  shareLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  shareLinkIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.violet[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareLinkUrl: {
    ...typography.small,
    color: colors.gray[500],
    flex: 1,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.violet[50],
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  copyBtnText: {
    ...typography.small,
    color: colors.violet[600],
    fontWeight: '600',
    fontSize: 12,
  },
  copiedToast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: spacing.sm,
  },
  copiedToastText: {
    ...typography.small,
    color: colors.violet[600],
    fontWeight: '600',
    fontSize: 12,
  },
  shareActions: {
    marginTop: spacing.md,
  },
  shareActionBtn: {
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  shareActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: 14,
    borderRadius: radius.md,
  },
  shareActionText: {
    ...typography.bodyBold,
    color: colors.white,
    fontSize: 15,
  },

  // Tabs
  tabs: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: 4,
    ...shadows.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.sm,
  },
  tabActive: {
    backgroundColor: colors.violet[50],
  },
  tabText: {
    ...typography.small,
    color: colors.gray[400],
    fontWeight: '600',
  },
  tabTextActive: {
    color: colors.violet[600],
  },

  // Scroll content
  scrollContent: {
    flex: 1,
  },
  scrollInner: {
    padding: spacing.lg,
  },

  // Summary card
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.violet[50],
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  sBadgeText: {
    ...typography.small,
    color: colors.violet[600],
    fontWeight: '600',
    fontSize: 12,
  },
  summaryText: {
    ...typography.body,
    color: colors.gray[600],
    lineHeight: 22,
  },

  // Budget card
  budgetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  budgetIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.amber[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetLabel: {
    ...typography.small,
    color: colors.gray[500],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 10,
  },
  budgetValue: {
    ...typography.bodyBold,
    color: colors.gray[900],
    fontSize: 15,
  },

  // Compact day
  compactDay: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  compactDayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  compactDayDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.violet[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactDayNum: {
    ...typography.small,
    color: colors.white,
    fontWeight: '700',
    fontSize: 12,
  },
  compactDayDate: {
    ...typography.bodyBold,
    color: colors.gray[800],
    fontSize: 14,
  },
  compactActivity: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    paddingLeft: 4,
  },
  compactActivityTitle: {
    ...typography.small,
    color: colors.gray[800],
    fontWeight: '600',
    fontSize: 13,
  },
  compactActivityDesc: {
    ...typography.small,
    color: colors.gray[400],
    fontSize: 12,
    marginTop: 1,
  },

  // Collaborator row
  collabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  collabAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.gray[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  collabAvatarOwner: {
    backgroundColor: colors.violet[100],
  },
  collabAvatarText: {
    ...typography.bodyBold,
    color: colors.violet[700],
    fontSize: 18,
  },
  collabName: {
    ...typography.bodyBold,
    color: colors.gray[900],
    fontSize: 15,
  },
  collabRole: {
    ...typography.small,
    color: colors.gray[500],
    fontSize: 12,
  },
  ownerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.amber[50],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  ownerBadgeText: {
    ...typography.small,
    color: colors.amber[700],
    fontWeight: '600',
    fontSize: 10,
  },

  // Empty collaborators
  emptyCollab: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyCollabIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyCollabTitle: {
    ...typography.bodyBold,
    color: colors.gray[700],
    marginBottom: spacing.xs,
  },
  emptyCollabDesc: {
    ...typography.caption,
    color: colors.gray[400],
    textAlign: 'center',
    maxWidth: 260,
    lineHeight: 20,
  },

  // Invite card
  inviteCard: {
    marginTop: spacing.md,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  inviteCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.violet[100],
  },
  inviteIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  inviteTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
    fontSize: 14,
  },
  inviteDesc: {
    ...typography.small,
    color: colors.gray[500],
    fontSize: 12,
    marginTop: 1,
  },

  // Info note
  infoNote: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  infoNoteText: {
    ...typography.small,
    color: colors.gray[400],
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
});
