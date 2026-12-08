import { NativeModules, Platform } from 'react-native';
import { DailyQuote, PgHostel } from '../types/models';

interface WidgetBridgeInterface {
  updateWidgetData?: (
    quoteText: string,
    quoteAuthor: string,
    latestPgTitle: string,
    latestPgMeta: string
  ) => void;
}

const nativeBridge = NativeModules.WidgetBridgeModule as WidgetBridgeInterface | undefined;

export function syncHomeScreenWidget(quote: DailyQuote, latestPg?: PgHostel | null): void {
  if (Platform.OS !== 'android') return;

  const pgTitle = latestPg ? latestPg.name : 'Explore PGs Near You';
  const pgMeta = latestPg
    ? `${latestPg.area} • Rs. ${latestPg.rentMin.toLocaleString('en-IN')} - Rs. ${latestPg.rentMax.toLocaleString('en-IN')}`
    : 'Tap to browse verified hostels';

  try {
    nativeBridge?.updateWidgetData?.(quote.text, quote.author, pgTitle, pgMeta);
  } catch {
    // Safe fallback when running inside Expo Go without custom native module
  }
}
