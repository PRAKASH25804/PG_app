import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { DailyQuote, PgHostel } from '../types/models';

const CHANNEL_NEW_PG = 'new-pg-alerts';
const CHANNEL_DAILY_QUOTE = 'daily-quotes';
const CHANNEL_APPOINTMENTS = 'pg-appointments';
const DAILY_QUOTE_NOTIFICATION_ID = 'pgi-daily-quote-8am';

type NotificationsModule = typeof import('expo-notifications');

let cachedModule: NotificationsModule | null | undefined;

export function isExpoGoClient(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}

/**
 * Lazy-loads expo-notifications only outside Expo Go StoreClient so Expo Go
 * does not emit the SDK 53+ remote-push warning while standalone APK/IPA builds
 * receive full local and scheduled notification support.
 */
export function getNotificationsModule(): NotificationsModule | null {
  if (cachedModule !== undefined) return cachedModule;
  if (Platform.OS === 'web' || isExpoGoClient()) {
    cachedModule = null;
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-notifications') as NotificationsModule;
    mod.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    cachedModule = mod;
    return mod;
  } catch {
    cachedModule = null;
    return null;
  }
}

export async function initializeNotifications(): Promise<boolean> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return false;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_NEW_PG, {
        name: 'New PG Hostel Alerts',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0D6E4F',
      });

      await Notifications.setNotificationChannelAsync(CHANNEL_DAILY_QUOTE, {
        name: 'Daily Motivational Quote',
        importance: Notifications.AndroidImportance.DEFAULT,
        lightColor: '#0D6E4F',
      });

      await Notifications.setNotificationChannelAsync(CHANNEL_APPOINTMENTS, {
        name: 'Appointment Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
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

export async function scheduleVisitReminder(
  pgName: string,
  scheduledAt: string,
  minutesBefore: 30 | 60,
  enquiryId: string
): Promise<string | null> {
  const Notifications = getNotificationsModule();
  const reminderAt = new Date(new Date(scheduledAt).getTime() - minutesBefore * 60_000);
  if (!Notifications || Number.isNaN(reminderAt.getTime()) || reminderAt.getTime() <= Date.now()) {
    return null;
  }

  try {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title: 'PG Visit Reminder',
        body: `Your visit to ${pgName} is in ${minutesBefore === 60 ? '1 hour' : '30 minutes'}.`,
        data: { type: 'appointment_reminder', enquiryId },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderAt,
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_APPOINTMENTS } : {}),
      },
    });
  } catch {
    return null;
  }
}

export async function cancelVisitReminder(notificationId?: string): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications || !notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function scheduleDailyQuoteNotification(quote: DailyQuote): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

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
    // Graceful no-op on unsupported environments
  }
}

export async function triggerInstantDailyQuoteNotification(quote: DailyQuote): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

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
    // Graceful no-op
  }
}

export function formatNewPgNotificationMessage(pg: PgHostel): string {
  const minFormatted = pg.rentMin.toLocaleString('en-IN');
  const maxFormatted = pg.rentMax.toLocaleString('en-IN');
  return `New PG added: ${pg.name} in ${pg.area} - Rs. ${minFormatted} to Rs. ${maxFormatted}`;
}

export async function sendNewPgNotification(pg: PgHostel): Promise<string> {
  const body = formatNewPgNotificationMessage(pg);
  const Notifications = getNotificationsModule();
  if (!Notifications) return body;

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
    // Graceful fallback
  }
  return body;
}
