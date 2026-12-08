import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { DailyQuote, PgHostel } from '../types/models';

const CHANNEL_NEW_PG = 'new-pg-alerts';
const CHANNEL_DAILY_QUOTE = 'daily-quotes';
const DAILY_QUOTE_NOTIFICATION_ID = 'pgi-daily-quote-8am';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function initializeNotifications(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_NEW_PG, {
        name: 'New PG Hostel Alerts',
        importance: AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0D6E4F',
      });

      await Notifications.setNotificationChannelAsync(CHANNEL_DAILY_QUOTE, {
        name: 'Daily Motivational Quote',
        importance: AndroidImportance.DEFAULT,
        lightColor: '#0D6E4F',
      });
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  } catch {
    return false;
  }
}

export async function scheduleDailyQuoteNotification(quote: DailyQuote): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(DAILY_QUOTE_NOTIFICATION_ID).catch(
      () => undefined
    );

    await Notifications.scheduleNotificationAsync({
      identifier: DAILY_QUOTE_NOTIFICATION_ID,
      content: {
        title: 'Daily Inspiration — PG App',
        body: `"${quote.text}" — ${quote.author}`,
        data: { type: 'daily_quote', dateKey: quote.dateKey },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 8,
        minute: 0,
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_DAILY_QUOTE } : {}),
      },
    });
  } catch {
    // Graceful no-op on unsupported environments (e.g., web)
  }
}

export async function triggerInstantDailyQuoteNotification(quote: DailyQuote): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '8:00 AM Daily Motivational Quote',
        body: `"${quote.text}" — ${quote.author}`,
        data: { type: 'daily_quote', dateKey: quote.dateKey },
      },
      trigger:
        Platform.OS === 'android'
          ? {
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              seconds: 1,
              channelId: CHANNEL_DAILY_QUOTE,
            }
          : null,
    });
  } catch {
    // Graceful no-op on unsupported environments
  }
}

export function formatNewPgNotificationMessage(pg: PgHostel): string {
  const minFormatted = pg.rentMin.toLocaleString('en-IN');
  const maxFormatted = pg.rentMax.toLocaleString('en-IN');
  return `New PG added: ${pg.name} in ${pg.area} - Rs. ${minFormatted} to Rs. ${maxFormatted}`;
}

/**
 * Dispatches a new-PG alert to all registered users.
 * In production with Firebase Cloud Messaging, the server fans out to topic `all_users`;
 * locally we trigger an immediate interactive notification that deep-links to `/pg/[id]`.
 */
export async function sendNewPgNotification(pg: PgHostel): Promise<string> {
  const body = formatNewPgNotificationMessage(pg);
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'New PG Hostel Listed',
        body,
        data: { type: 'new_pg', pgId: pg.id, topic: 'all_users' },
      },
      trigger:
        Platform.OS === 'android'
          ? {
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              seconds: 1,
              channelId: CHANNEL_NEW_PG,
            }
          : null,
    });
  } catch {
    // Graceful fallback so state still records the in-app notification
  }
  return body;
}
