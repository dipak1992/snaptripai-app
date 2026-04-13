import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { registerPushToken } from '../api/endpoints';

// Configure default notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotifications(): Promise<string | null> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return null;
    }

    // Get Expo push token
    const tokenResponse = await Notifications.getExpoPushTokenAsync();
    const token = tokenResponse.data;

    // Register with backend
    await registerPushToken(token).catch(() => {
      // Backend registration can fail silently on first try
    });

    // Configure Android channel
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'SnapTrip Notifications',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#7c3aed',
      });
    }

    return token;
  } catch {
    return null;
  }
}

// Schedule a local notification (e.g., pre-trip reminder)
export async function scheduleTripReminder(
  tripTitle: string,
  departureDate: Date,
): Promise<string | null> {
  try {
    // Remind 1 day before departure
    const reminderDate = new Date(departureDate);
    reminderDate.setDate(reminderDate.getDate() - 1);
    reminderDate.setHours(9, 0, 0, 0);

    if (reminderDate.getTime() <= Date.now()) return null;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Trip Tomorrow!',
        body: `Your trip "${tripTitle}" starts tomorrow. Have you packed everything?`,
        data: { type: 'trip_reminder' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
      },
    });

    return id;
  } catch {
    return null;
  }
}

// "You haven't planned a trip in 2 weeks" nudge
export async function scheduleInactivityNudge(): Promise<void> {
  try {
    // Cancel existing nudge first
    await Notifications.cancelAllScheduledNotificationsAsync();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Where to next?',
        body: "You haven't planned a trip in a while. Snap a photo or let AI inspire you!",
        data: { type: 'inactivity_nudge' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 14 * 24 * 60 * 60, // 14 days
        repeats: false,
      },
    });
  } catch {
    // Non-critical
  }
}

// Send instant local notification (e.g., "Your trip plan is ready")
export async function sendTripReadyNotification(tripTitle: string): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Trip Plan Ready!',
        body: `Your "${tripTitle}" itinerary is ready to explore.`,
        data: { type: 'trip_ready' },
        sound: true,
      },
      trigger: null, // Immediate
    });
  } catch {
    // Non-critical
  }
}
