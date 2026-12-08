import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { createSeedDatabase } from '../data/seedData';
import {
  AppNotificationItem,
  ChatMessage,
  OwnerAccount,
  PgHostel,
  PgReview,
  RoommateProfile,
  UserAccount,
  UserRole,
  VisitEnquiry,
} from '../types/models';

const STORAGE_KEYS = {
  INITIALIZED: '@pgi_pgapp/initialized_v1',
  USERS: '@pgi_pgapp/users_v1',
  OWNERS: '@pgi_pgapp/owners_v1',
  PGS: '@pgi_pgapp/pgs_v1',
  FAVOURITES: '@pgi_pgapp/favourites_v1',
  REVIEWS: '@pgi_pgapp/reviews_v1',
  NOTIFICATIONS: '@pgi_pgapp/notifications_v1',
  THEME: '@pgi_pgapp/theme_v1',
  ROOMMATES: '@pgi_pgapp/roommates_v1',
  ENQUIRIES: '@pgi_pgapp/enquiries_v1',
  CHATS: '@pgi_pgapp/chats_v1',
};

export const INITIAL_ROOMMATES: RoommateProfile[] = [
  {
    id: 'rm_01',
    alias: 'Kavin R • Anna Univ',
    occupation: 'Studying',
    gender: 'Male',
    preferredArea: 'Guindy',
    budgetMax: 9500,
    lifestyleTags: ['Quiet Study', 'Non-Smoker', 'Early Bird'],
    bio: 'Final-year CSE student looking for a tidy 2-sharing AC room near Guindy / Anna University.',
    createdAt: '2026-12-02T09:00:00.000Z',
  },
  {
    id: 'rm_02',
    alias: 'Sneha M • IT Analyst',
    occupation: 'Employee',
    gender: 'Female',
    preferredArea: 'OMR Thoraipakkam',
    budgetMax: 12000,
    lifestyleTags: ['Tech / Coding', 'Non-Smoker', 'Gym Buddy'],
    bio: 'Working on OMR, looking for a friendly roommate for a twin-sharing AC PG with food.',
    createdAt: '2026-12-03T10:30:00.000Z',
  },
  {
    id: 'rm_03',
    alias: 'Rohan V • B.Tech Intern',
    occupation: 'Studying',
    gender: 'Male',
    preferredArea: 'Pallavaram',
    budgetMax: 9000,
    lifestyleTags: ['Tech / Coding', 'Night Owl', 'Non-Smoker'],
    bio: 'Interning near GST Road; looking for a 2 or 3 sharing roommate around Pallavaram.',
    createdAt: '2026-12-05T14:00:00.000Z',
  },
];

const SECURE_SESSION_KEY = 'pgi_pgapp_active_session_v1';

export interface ActiveSession {
  role: UserRole;
  accountId: string;
  signedInAt: string;
}

export interface PersistedDatabase {
  users: UserAccount[];
  owners: OwnerAccount[];
  pgs: PgHostel[];
  favouritesByUser: Record<string, string[]>;
  reviews: PgReview[];
  notifications: AppNotificationItem[];
  themeMode: 'light' | 'dark';
}

export async function bootstrapDatabase(): Promise<PersistedDatabase> {
  const initialized = await AsyncStorage.getItem(STORAGE_KEYS.INITIALIZED);

  if (!initialized) {
    const seed = await createSeedDatabase();
    const initialNotifications: AppNotificationItem[] = [
      {
        id: 'notif_seed_1',
        title: 'New PG Hostel Listed',
        body: 'New PG added: Sri Sai Residency PG in Pallavaram - Rs. 8,000 to Rs. 10,000',
        type: 'new_pg',
        pgId: 'pg_01',
        createdAt: new Date().toISOString(),
        read: false,
      },
    ];

    await AsyncStorage.multiSet([
      [STORAGE_KEYS.USERS, JSON.stringify(seed.users)],
      [STORAGE_KEYS.OWNERS, JSON.stringify(seed.owners)],
      [STORAGE_KEYS.PGS, JSON.stringify(seed.pgs)],
      [STORAGE_KEYS.FAVOURITES, JSON.stringify(seed.favouritesByUser)],
      [STORAGE_KEYS.REVIEWS, JSON.stringify(seed.reviews)],
      [STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(initialNotifications)],
      [STORAGE_KEYS.THEME, 'light'],
      [STORAGE_KEYS.INITIALIZED, 'true'],
    ]);

    return {
      ...seed,
      notifications: initialNotifications,
      themeMode: 'light',
    };
  }

  const pairs = await AsyncStorage.multiGet([
    STORAGE_KEYS.USERS,
    STORAGE_KEYS.OWNERS,
    STORAGE_KEYS.PGS,
    STORAGE_KEYS.FAVOURITES,
    STORAGE_KEYS.REVIEWS,
    STORAGE_KEYS.NOTIFICATIONS,
    STORAGE_KEYS.THEME,
  ]);

  const map = Object.fromEntries(pairs);
  const parseJson = <T,>(raw: string | null | undefined, fallback: T): T => {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  };

  return {
    users: parseJson<UserAccount[]>(map[STORAGE_KEYS.USERS], []),
    owners: parseJson<OwnerAccount[]>(map[STORAGE_KEYS.OWNERS], []),
    pgs: parseJson<PgHostel[]>(map[STORAGE_KEYS.PGS], []),
    favouritesByUser: parseJson<Record<string, string[]>>(map[STORAGE_KEYS.FAVOURITES], {}),
    reviews: parseJson<PgReview[]>(map[STORAGE_KEYS.REVIEWS], []),
    notifications: parseJson<AppNotificationItem[]>(map[STORAGE_KEYS.NOTIFICATIONS], []),
    themeMode: map[STORAGE_KEYS.THEME] === 'dark' ? 'dark' : 'light',
  };
}

export async function saveUsers(users: UserAccount[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export async function saveOwners(owners: OwnerAccount[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.OWNERS, JSON.stringify(owners));
}

export async function savePgs(pgs: PgHostel[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.PGS, JSON.stringify(pgs));
}

export async function saveFavourites(
  favouritesByUser: Record<string, string[]>
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify(favouritesByUser));
}

export async function saveReviews(reviews: PgReview[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
}

export async function saveNotifications(
  notifications: AppNotificationItem[]
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
}

export async function saveThemeMode(mode: 'light' | 'dark'): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.THEME, mode);
}

export async function loadRoommates(): Promise<RoommateProfile[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.ROOMMATES);
  if (!raw) {
    await AsyncStorage.setItem(STORAGE_KEYS.ROOMMATES, JSON.stringify(INITIAL_ROOMMATES));
    return INITIAL_ROOMMATES;
  }
  try {
    return JSON.parse(raw) as RoommateProfile[];
  } catch {
    return INITIAL_ROOMMATES;
  }
}

export async function saveRoommates(roommates: RoommateProfile[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.ROOMMATES, JSON.stringify(roommates));
}

export async function loadEnquiries(): Promise<VisitEnquiry[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.ENQUIRIES);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as VisitEnquiry[];
  } catch {
    return [];
  }
}

export async function saveEnquiries(enquiries: VisitEnquiry[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.ENQUIRIES, JSON.stringify(enquiries));
}

export async function loadChats(): Promise<ChatMessage[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.CHATS);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as ChatMessage[];
  } catch {
    return [];
  }
}

export async function saveChats(chats: ChatMessage[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
}

export async function saveSecureSession(session: ActiveSession | null): Promise<void> {
  try {
    if (!session) {
      await SecureStore.deleteItemAsync(SECURE_SESSION_KEY);
    } else {
      await SecureStore.setItemAsync(SECURE_SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Web fallback where SecureStore may be unavailable
    if (!session) {
      await AsyncStorage.removeItem(SECURE_SESSION_KEY);
    } else {
      await AsyncStorage.setItem(SECURE_SESSION_KEY, JSON.stringify(session));
    }
  }
}

export async function loadSecureSession(): Promise<ActiveSession | null> {
  try {
    const raw = await SecureStore.getItemAsync(SECURE_SESSION_KEY);
    return raw ? (JSON.parse(raw) as ActiveSession) : null;
  } catch {
    const fallback = await AsyncStorage.getItem(SECURE_SESSION_KEY);
    return fallback ? (JSON.parse(fallback) as ActiveSession) : null;
  }
}

/**
 * Privacy-preserving aggregator for PG Owners:
 * Returns ONLY the integer count of users who favourited a PG, never personal info.
 */
export function countPgFavouritesAnonymously(
  pgId: string,
  favouritesByUser: Record<string, string[]>
): number {
  let count = 0;
  for (const favIds of Object.values(favouritesByUser)) {
    if (favIds.includes(pgId)) {
      count += 1;
    }
  }
  return count;
}
