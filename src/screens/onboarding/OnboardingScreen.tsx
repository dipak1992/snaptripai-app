import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import GradientButton from '../../components/GradientButton';
import { colors, gradients, spacing, typography, radius, screen } from '../../theme';
import type { OnboardingParamList } from '../../types';

type Props = NativeStackScreenProps<OnboardingParamList, 'OnboardingSlides'>;

interface Slide {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: readonly string[];
  title: string;
  subtitle: string;
  description: string;
}

const SLIDES: Slide[] = [
  {
    id: 'snap',
    icon: 'camera',
    iconBg: gradients.primary,
    title: 'Snap Trip',
    subtitle: 'Point. Snap. Explore.',
    description:
      'Take a photo of any landmark or destination — our AI instantly recognizes it and creates a personalized trip plan.',
  },
  {
    id: 'plan',
    icon: 'compass',
    iconBg: [colors.amber[500], colors.pink[500]] as const,
    title: 'Plan Your Way',
    subtitle: 'Your trip, your rules.',
    description:
      'Pick a country, set your budget, choose your interests — AI builds a complete multi-day itinerary tailored to you.',
  },
  {
    id: 'treks',
    icon: 'trail-sign',
    iconBg: [colors.violet[500], colors.violet[800]] as const,
    title: 'Himalayan Treks',
    subtitle: 'Curated adventures await.',
    description:
      'Browse hand-picked Himalayan treks with full itineraries, gear lists, permit guides, and booking assistance.',
  },
];

const { width } = Dimensions.get('window');

export default function OnboardingScreen({ navigation }: Props) {
  const flatListRef = useRef<FlatList<Slide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    if (index !== activeIndex) {
      setActiveIndex(index);
      Haptics.selectionAsync();
    }
  };

  const goNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      navigation.navigate('OnboardingPreferences');
    }
  };

  const skip = () => {
    navigation.navigate('OnboardingPreferences');
  };

  return (
    <View style={styles.container}>
      {/* Skip button */}
      <TouchableOpacity style={styles.skipBtn} onPress={skip}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <LinearGradient
              colors={[...item.iconBg]}
              style={styles.iconCircle}
            >
              <Ionicons name={item.icon} size={48} color={colors.white} />
            </LinearGradient>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        )}
      />

      {/* Pagination + action */}
      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
        <GradientButton
          title={activeIndex === SLIDES.length - 1 ? 'Get Started' : 'Next'}
          onPress={goNext}
          style={{ marginHorizontal: spacing.xl }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  skipBtn: {
    position: 'absolute',
    top: 60,
    right: spacing.lg,
    zIndex: 10,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  skipText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.gray[500],
  },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: 120,
  },
  iconCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.h1,
    color: colors.gray[900],
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.h3,
    color: colors.violet[600],
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  description: {
    ...typography.body,
    color: colors.gray[500],
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
  footer: {
    paddingBottom: 50,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 28,
    backgroundColor: colors.violet[600],
  },
  dotInactive: {
    width: 8,
    backgroundColor: colors.gray[200],
  },
});
