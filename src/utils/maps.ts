import { Platform, Linking, Alert } from 'react-native';

interface MapLocation {
  lat: number;
  lng: number;
  label?: string;
  address?: string;
}

/**
 * Opens the native maps app with the given location.
 * iOS → Apple Maps, Android → Google Maps
 * Falls back to Google Maps web URL if native app isn't available.
 */
export async function openInMaps(location: MapLocation): Promise<void> {
  const { lat, lng, label, address } = location;
  const encodedLabel = encodeURIComponent(label || address || 'Location');

  const urls = Platform.select({
    ios: [
      // Apple Maps
      `maps:0,0?q=${encodedLabel}&ll=${lat},${lng}`,
      // Google Maps iOS app
      `comgooglemaps://?q=${encodedLabel}&center=${lat},${lng}&zoom=15`,
      // Fallback
      `https://maps.apple.com/?q=${encodedLabel}&ll=${lat},${lng}`,
    ],
    android: [
      // Google Maps Android
      `geo:${lat},${lng}?q=${lat},${lng}(${encodedLabel})`,
      // Fallback
      `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    ],
    default: [`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`],
  })!;

  for (const url of urls) {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        return;
      }
    } catch {
      continue;
    }
  }

  // Last resort: open in browser
  try {
    await Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    );
  } catch {
    Alert.alert('Maps Unavailable', 'Could not open maps application.');
  }
}

/**
 * Opens directions to a location from current position.
 */
export async function openDirections(location: MapLocation): Promise<void> {
  const { lat, lng } = location;

  const url = Platform.select({
    ios: `maps:0,0?daddr=${lat},${lng}&dirflg=d`,
    android: `google.navigation:q=${lat},${lng}`,
    default: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  })!;

  try {
    await Linking.openURL(url);
  } catch {
    await Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    ).catch(() => {
      Alert.alert('Maps Unavailable', 'Could not open directions.');
    });
  }
}
