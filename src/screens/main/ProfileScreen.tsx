import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { colors, gradients, spacing, typography, radius, shadows } from '../../theme';
import type { RootStackParamList } from '../../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: `Join me on SnapTrip! Use my referral code: ${user?.referralCode || 'SNAPTRIP'}\n\nhttps://snaptripai.com/invite/${user?.referralCode || ''}`,
      });
    } catch {
      // user cancelled
    }
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '??';

  const planLabel = user?.plan === 'premium' ? 'Premium' : user?.plan === 'pro' ? 'Pro' : 'Free';
  const planColor =
    user?.plan === 'premium'
      ? colors.amber[500]
      : user?.plan === 'pro'
        ? colors.violet[600]
        : colors.gray[500];

  const tripsUsed = user?.tripsGenerated ?? 0;
  const tripsLimit = user?.tripsLimit ?? 5;
  const tripsPercent = tripsLimit > 0 ? Math.min(tripsUsed / tripsLimit, 1) : 0;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={[...gradients.primary]} style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{user?.name || 'Traveler'}</Text>
          <Text style={styles.email}>{user?.email || ''}</Text>

          {/* Plan badge */}
          <View style={[styles.planBadge, { backgroundColor: planColor + '20', borderColor: planColor }]}>
            <Ionicons
              name={user?.plan === 'free' ? 'flash-outline' : 'diamond-outline'}
              size={14}
              color={planColor}
            />
            <Text style={[styles.planText, { color: planColor }]}>{planLabel} Plan</Text>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Plan usage card */}
          <View style={styles.usageCard}>
            <View style={styles.usageHeader}>
              <Text style={styles.usageTitle}>Trip Generation</Text>
              <Text style={styles.usageCount}>
                {tripsUsed}/{tripsLimit}
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${tripsPercent * 100}%`,
                    backgroundColor:
                      tripsPercent > 0.8 ? colors.pink[500] : colors.violet[500],
                  },
                ]}
              />
            </View>
            <Text style={styles.usageHint}>
              {tripsLimit - tripsUsed} trips remaining this month
            </Text>
            {user?.plan === 'free' && (
              <TouchableOpacity style={styles.upgradeBtn} activeOpacity={0.7}>
                <LinearGradient
                  colors={[...gradients.accent]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.upgradeBtnGradient}
                >
                  <Ionicons name="diamond" size={16} color={colors.white} />
                  <Text style={styles.upgradeBtnText}>Upgrade to Pro</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>

          {/* Referral card */}
          <TouchableOpacity style={styles.referralCard} onPress={handleShare} activeOpacity={0.8}>
            <View style={styles.referralLeft}>
              <View style={styles.referralIconCircle}>
                <Ionicons name="gift-outline" size={22} color={colors.violet[600]} />
              </View>
              <View>
                <Text style={styles.referralTitle}>Invite Friends</Text>
                <Text style={styles.referralSub}>
                  {user?.referralCount ?? 0} friends joined
                </Text>
              </View>
            </View>
            <View style={styles.referralCodeBox}>
              <Text style={styles.referralCode}>
                {user?.referralCode || 'SNAPTRIP'}
              </Text>
              <Ionicons name="share-outline" size={16} color={colors.violet[600]} />
            </View>
          </TouchableOpacity>

          {/* Menu items */}
          <View style={styles.menuSection}>
            <Text style={styles.menuSectionLabel}>Account</Text>
            <MenuItem icon="person-outline" label="Edit Profile" />
            <MenuItem icon="notifications-outline" label="Notifications" />
            <MenuItem icon="bookmark-outline" label="Saved Trips" />
          </View>

          <View style={styles.menuSection}>
            <Text style={styles.menuSectionLabel}>App</Text>
            <MenuItem
              icon="trail-sign-outline"
              label="Himalayan Treks"
              onPress={() => navigation.navigate('TrekList')}
            />
            <MenuItem icon="settings-outline" label="Settings" />
            <MenuItem icon="shield-checkmark-outline" label="Privacy Policy" />
            <MenuItem icon="help-circle-outline" label="Help & Support" />
          </View>

          {/* Logout */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={colors.pink[600]} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>

          {/* Version */}
          <Text style={styles.version}>SnapTrip v1.0.0</Text>
          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </View>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} activeOpacity={0.6} onPress={onPress}>
      <View style={styles.menuIcon}>
        <Ionicons name={icon} size={20} color={colors.violet[600]} />
      </View>
      <Text style={styles.menuLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.gray[300]} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },

  // Header
  header: {
    paddingTop: 72,
    paddingBottom: spacing.xl + 10,
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: {
    ...typography.h2,
    color: colors.white,
  },
  name: {
    ...typography.h3,
    color: colors.white,
    marginBottom: 2,
  },
  email: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.8)',
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  planText: {
    ...typography.small,
    fontWeight: '700',
  },

  // Content
  content: {
    backgroundColor: colors.gray[50],
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    marginTop: -spacing.md,
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
  },

  // Usage card
  usageCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  usageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  usageTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
  },
  usageCount: {
    ...typography.bodyBold,
    color: colors.violet[600],
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.gray[100],
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  usageHint: {
    ...typography.small,
    color: colors.gray[500],
    marginTop: spacing.sm,
  },
  upgradeBtn: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  upgradeBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
  },
  upgradeBtnText: {
    ...typography.bodyBold,
    color: colors.white,
  },

  // Referral
  referralCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...shadows.sm,
  },
  referralLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  referralIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.violet[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  referralTitle: {
    ...typography.bodyBold,
    color: colors.gray[900],
  },
  referralSub: {
    ...typography.small,
    color: colors.gray[500],
    marginTop: 1,
  },
  referralCodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.violet[50],
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
  },
  referralCode: {
    ...typography.small,
    fontWeight: '700',
    color: colors.violet[600],
    letterSpacing: 0.5,
  },

  // Menu
  menuSection: {
    marginBottom: spacing.lg,
  },
  menuSectionLabel: {
    ...typography.small,
    color: colors.gray[400],
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.violet[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  menuLabel: {
    ...typography.body,
    color: colors.gray[800],
    flex: 1,
  },

  // Logout
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  logoutText: {
    ...typography.bodyBold,
    color: colors.pink[600],
  },

  // Version
  version: {
    ...typography.small,
    color: colors.gray[400],
    textAlign: 'center',
  },
});
