import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { detectPlace, generateTripPlan } from '../../api/endpoints';
import { cacheTripPlan } from '../../utils/offlineStorage';
import { sendTripReadyNotification } from '../../utils/notifications';
import GradientButton from '../../components/GradientButton';
import { colors, gradients, spacing, typography, radius, shadows, screen } from '../../theme';
import type { RootStackParamList } from '../../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

type ProcessingStage = 'idle' | 'detecting' | 'generating' | 'done';

export default function CameraScreen() {
  const navigation = useNavigation<Nav>();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [stage, setStage] = useState<ProcessingStage>('idle');
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation for the shutter button
  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
    ).start();
  };

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (photo) {
        setCapturedUri(photo.uri);
        processImage(photo.uri);
      }
    } catch {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setCapturedUri(result.assets[0].uri);
      processImage(result.assets[0].uri);
    }
  };

  const processImage = async (uri: string) => {
    startPulse();
    try {
      setStage('detecting');
      const detection = await detectPlace(uri);

      setStage('generating');
      const plan = await generateTripPlan(detection, uri);
      plan.coverImageUri = uri;

      // Cache for offline access
      await cacheTripPlan(plan);

      // Send local push notification
      sendTripReadyNotification(plan.title).catch(() => {});

      setStage('done');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Small delay so user sees "done" state briefly
      setTimeout(() => {
        navigation.navigate('TripPlan', { plan });
        resetState();
      }, 400);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      Alert.alert('Detection Failed', message);
      resetState();
    }
  };

  const resetState = () => {
    setCapturedUri(null);
    setStage('idle');
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  };

  // ── Permission gate ──────────────────────────────
  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <LinearGradient
          colors={[...gradients.hero]}
          style={styles.permissionGradient}
        >
          <View style={styles.permissionIconCircle}>
            <Ionicons name="camera" size={40} color={colors.violet[600]} />
          </View>
          <Text style={styles.permissionTitle}>Camera Access</Text>
          <Text style={styles.permissionText}>
            SnapTrip needs camera access to identify places and create personalized trip plans for you.
          </Text>
          <GradientButton
            title="Enable Camera"
            onPress={requestPermission}
            style={{ width: 220 }}
          />
        </LinearGradient>
      </View>
    );
  }

  // ── Processing overlay ───────────────────────────
  if (capturedUri && stage !== 'idle') {
    return (
      <View style={styles.container}>
        <Image source={{ uri: capturedUri }} style={styles.preview} blurRadius={3} />
        <View style={styles.overlay}>
          <Animated.View
            style={[styles.processingCard, { transform: [{ scale: pulseAnim }] }]}
          >
            {stage === 'done' ? (
              <Ionicons name="checkmark-circle" size={48} color={colors.violet[600]} />
            ) : (
              <ActivityIndicator size="large" color={colors.violet[600]} />
            )}
            <Text style={styles.processingTitle}>
              {stage === 'detecting' && 'Analyzing your photo...'}
              {stage === 'generating' && 'Creating trip plan...'}
              {stage === 'done' && 'Trip plan ready!'}
            </Text>
            <Text style={styles.processingSubtitle}>
              {stage === 'detecting' && 'AI is identifying the location'}
              {stage === 'generating' && 'Building your personalized itinerary'}
              {stage === 'done' && 'Redirecting you now'}
            </Text>
          </Animated.View>

          <TouchableOpacity style={styles.cancelButton} onPress={resetState}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── Camera view ──────────────────────────────────
  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back">
        {/* Top bar */}
        <View style={styles.topBar}>
          <Text style={styles.topBarTitle}>SnapTrip</Text>
        </View>

        {/* Viewfinder corners */}
        <View style={styles.viewfinder}>
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
          <Text style={styles.viewfinderHint}>
            Point at any landmark or destination
          </Text>
        </View>

        {/* Bottom controls */}
        <View style={styles.controls}>
          <TouchableOpacity style={styles.galleryButton} onPress={pickImage}>
            <Ionicons name="images-outline" size={26} color={colors.white} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.shutterOuter} onPress={takePhoto}>
            <LinearGradient
              colors={[...gradients.primary]}
              style={styles.shutterInner}
            >
              <Ionicons name="camera" size={28} color={colors.white} />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.flipButton} disabled>
            <Ionicons name="swap-horizontal-outline" size={26} color="rgba(255,255,255,0.4)" />
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}

const CORNER_SIZE = 32;
const CORNER_WIDTH = 3;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
  },
  camera: {
    flex: 1,
  },

  // Top bar
  topBar: {
    paddingTop: 60,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  topBarTitle: {
    ...typography.h3,
    color: colors.white,
    textAlign: 'center',
  },

  // Viewfinder
  viewfinder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 40,
    marginVertical: 60,
  },
  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
    borderColor: colors.white,
    borderTopLeftRadius: 8,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
    borderColor: colors.white,
    borderTopRightRadius: 8,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
    borderColor: colors.white,
    borderBottomLeftRadius: 8,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
    borderColor: colors.white,
    borderBottomRightRadius: 8,
  },
  viewfinderHint: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: spacing.md,
  },

  // Controls
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 50,
    paddingTop: spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  galleryButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    borderColor: colors.white,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flipButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Processing overlay
  preview: {
    ...StyleSheet.absoluteFillObject,
    width: screen.width,
    height: screen.height,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    width: screen.width - 80,
    ...shadows.lg,
  },
  processingTitle: {
    ...typography.h3,
    color: colors.gray[900],
    marginTop: spacing.md,
    textAlign: 'center',
  },
  processingSubtitle: {
    ...typography.caption,
    color: colors.gray[500],
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  cancelButton: {
    marginTop: spacing.xl,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  cancelText: {
    ...typography.bodyBold,
    color: 'rgba(255,255,255,0.8)',
  },

  // Permission
  permissionContainer: {
    flex: 1,
  },
  permissionGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  permissionIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  permissionTitle: {
    ...typography.h2,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  permissionText: {
    ...typography.body,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginBottom: spacing.xl,
    maxWidth: 300,
  },
});
