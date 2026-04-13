import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  PLAN_TIERS,
  getOfferings,
  purchasePackage,
  restorePurchases,
} from '../../utils/purchases';
import { markPaywallShown } from '../../utils/offlineStorage';
import { colors, gradients, spacing, typography, radius, shadows } from '../../theme';
import type { RootStackParamList, PlanTier } from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Paywall'>;

export default function PaywallScreen({ navigation, route }: Props) {
  const [selectedTier, setSelectedTier] = useState<string>('pro');
  const [purchasing, setPurchasing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    markPaywallShown();
    // Load real offerings from RevenueCat
    getOfferings()
      .then(() => setLoading(false))
      .catch(() => setLoading(false));
  }, []);

  const handlePurchase = async () => {
    const tier = PLAN_TIERS.find((t) => t.id === selectedTier);
    if (!tier || !tier.productId) return;

    setPurchasing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const packages = await getOfferings();
      const pkg = packages.find(
        (p) => p.product.identifier === tier.productId,
      );
      if (!pkg) {
        Alert.alert('Unavailable', 'This plan is not available in your region.');
        return;
      }
      const info = await purchasePackage(pkg);
      if (info) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Welcome to Pro!', 'Unlimited trip plans unlocked.', [
          { text: 'Awesome', onPress: () => navigation.goBack() },
        ]);
      }
    } catch {
      Alert.alert('Purchase Failed', 'Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    try {
      await restorePurchases();
      Alert.alert('Restored', 'Your purchases have been restored.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('Restore Failed', 'No previous purchases found.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Close */}
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="close" size={24} color={colors.gray[500]} />
        </TouchableOpacity>

        {/* Hero */}
        <LinearGradient
          colors={[...gradients.hero]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Ionicons name="diamond" size={48} color={colors.white} />
          <Text style={styles.heroTitle}>Unlock SnapTrip Pro</Text>
          <Text style={styles.heroSub}>
            Unlimited AI trip plans, offline access, and premium features.
          </Text>
        </LinearGradient>

        {/* Plan cards */}
        {PLAN_TIERS.filter((t) => t.id !== 'free').map((tier) => (
          <TierCard
            key={tier.id}
            tier={tier}
            selected={selectedTier === tier.id}
            onSelect={() => setSelectedTier(tier.id)}
          />
        ))}

        {/* Free comparison */}
        <View style={styles.freeComparison}>
          <Text style={styles.freeTitle}>Free plan includes:</Text>
          {PLAN_TIERS[0].features.map((f, i) => (
            <View key={i} style={styles.freeRow}>
              <Ionicons name="checkmark" size={16} color={colors.gray[400]} />
              <Text style={styles.freeText}>{f}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          onPress={handlePurchase}
          disabled={purchasing}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[...gradients.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaBtn}
          >
            {purchasing ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.ctaText}>
                Subscribe to{' '}
                {PLAN_TIERS.find((t) => t.id === selectedTier)?.name || 'Pro'}
              </Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleRestore} style={styles.restoreBtn}>
          <Text style={styles.restoreText}>Restore purchases</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function TierCard({
  tier,
  selected,
  onSelect,
}: {
  tier: PlanTier;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onSelect}
      activeOpacity={0.8}
      style={[styles.tierCard, selected && styles.tierCardSelected]}
    >
      {tier.popular && (
        <View style={styles.popularTag}>
          <Text style={styles.popularTagText}>Most Popular</Text>
        </View>
      )}
      <View style={styles.tierHeader}>
        <View>
          <Text style={[styles.tierName, selected && styles.tierNameSelected]}>
            {tier.name}
          </Text>
          <Text style={styles.tierPrice}>
            {tier.price}
            <Text style={styles.tierPeriod}>{tier.period}</Text>
          </Text>
        </View>
        <View
          style={[
            styles.radioOuter,
            selected && styles.radioOuterSelected,
          ]}
        >
          {selected && <View style={styles.radioInner} />}
        </View>
      </View>
      <View style={styles.tierFeatures}>
        {tier.features.map((f, i) => (
          <View key={i} style={styles.featureRow}>
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={selected ? colors.violet[500] : colors.gray[400]}
            />
            <Text
              style={[
                styles.featureText,
                selected && styles.featureTextSelected,
              ]}
            >
              {f}
            </Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    paddingBottom: spacing.lg,
  },
  closeBtn: {
    position: 'absolute',
    top: 56,
    right: spacing.lg,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Hero
  hero: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
  heroTitle: {
    ...typography.h1,
    color: colors.white,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  heroSub: {
    ...typography.body,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: spacing.sm,
    maxWidth: 300,
  },

  // Tier card
  tierCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.gray[200],
    backgroundColor: colors.white,
  },
  tierCardSelected: {
    borderColor: colors.violet[500],
    backgroundColor: colors.violet[50],
  },
  popularTag: {
    position: 'absolute',
    top: -12,
    right: spacing.lg,
    backgroundColor: colors.amber[500],
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  popularTagText: {
    ...typography.small,
    color: colors.white,
    fontWeight: '700',
  },
  tierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  tierName: {
    ...typography.h3,
    color: colors.gray[900],
  },
  tierNameSelected: {
    color: colors.violet[700],
  },
  tierPrice: {
    ...typography.h2,
    color: colors.gray[900],
    marginTop: 2,
  },
  tierPeriod: {
    ...typography.caption,
    color: colors.gray[500],
    fontWeight: '400',
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: colors.violet[600],
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.violet[600],
  },
  tierFeatures: {
    gap: spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  featureText: {
    ...typography.caption,
    color: colors.gray[600],
  },
  featureTextSelected: {
    color: colors.gray[800],
  },

  // Free comparison
  freeComparison: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.gray[50],
    borderRadius: radius.md,
  },
  freeTitle: {
    ...typography.bodyBold,
    color: colors.gray[700],
    marginBottom: spacing.sm,
  },
  freeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 6,
  },
  freeText: {
    ...typography.caption,
    color: colors.gray[500],
  },

  // Bottom bar
  bottomBar: {
    padding: spacing.lg,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  ctaBtn: {
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
  ctaText: {
    ...typography.bodyBold,
    color: colors.white,
    letterSpacing: 0.3,
  },
  restoreBtn: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  restoreText: {
    ...typography.caption,
    color: colors.gray[500],
  },
});
