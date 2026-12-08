import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import type { UserCredential } from 'firebase/auth';
import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDailyQuoteForDate } from '../data/quotes';
import { generateId, verifyPassword } from '../services/crypto';
import {
  auth as firebaseAuth,
  firestore,
  getFirebaseErrorCode,
  getFirebaseErrorMessage,
} from '../services/firebase';
import {
  DEFAULT_CHENNAI_LOCATION,
  detectCurrentLocation,
  haversineDistanceKm,
  resolveLocalityByQuery,
} from '../services/locationService';
import {
  cancelVisitReminder,
  initializeNotifications,
  scheduleVisitReminder,
  scheduleDailyQuoteNotification,
  sendNewPgNotification,
  triggerInstantDailyQuoteNotification,
} from '../services/notificationService';
import {
  bootstrapDatabase,
  countPgFavouritesAnonymously,
  loadChats,
  loadEnquiries,
  loadRoommates,
  loadSecureSession,
  saveChats,
  saveEnquiries,
  saveFavourites,
  saveNotifications,
  saveOwners,
  savePgs,
  saveReviews,
  saveRoommates,
  saveSecureSession,
  saveThemeMode,
  saveUsers,
} from '../services/storage';
import { hapticSelect, hapticSuccess, hapticTap } from '../services/haptics';
import { syncHomeScreenWidget } from '../services/widgetBridge';
import { DARK_THEME, LIGHT_THEME, ThemePalette } from '../theme/tokens';
import {
  AppNotificationItem,
  ChatMessage,
  DailyQuote,
  EmployeeDetails,
  FoodOption,
  GenderType,
  GeoPoint,
  OccupationType,
  OwnerAccount,
  PgGenderType,
  PgHostel,
  PgPhoto,
  PgReview,
  RoommateProfile,
  RoomType,
  SharingOption,
  StudyingDetails,
  UserAccount,
  UserRole,
  VisitEnquiry,
} from '../types/models';

export interface UserSignUpInput {
  name: string;
  dob: string;
  email: string;
  address: string;
  phone: string;
  gender: GenderType;
  occupation: OccupationType;
  studyingDetails?: StudyingDetails;
  employeeDetails?: EmployeeDetails;
  password: string;
}

export interface OwnerSignUpInput {
  ownerName: string;
  email: string;
  phone: string;
  password: string;
  pgName: string;
  pgContact: string;
  pgArea: string;
  pgCity: string;
  pgAddress: string;
  latitude: number;
  longitude: number;
  rentMin: number;
  rentMax: number;
  gender: PgGenderType;
  sharing: SharingOption[];
  roomType: RoomType;
  food: FoodOption;
  features: string[];
  photos: PgPhoto[];
}

export interface NewPgInput {
  name: string;
  contact: string;
  email: string;
  area: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  rentMin: number;
  rentMax: number;
  gender: PgGenderType;
  sharing: SharingOption[];
  roomType: RoomType;
  food: FoodOption;
  features: string[];
  photos: PgPhoto[];
}

function isGenderType(value: unknown): value is GenderType {
  return value === 'Male' || value === 'Female' || value === 'Other';
}

function isOccupationType(value: unknown): value is OccupationType {
  return value === 'Studying' || value === 'Employee';
}

function userProfileDocument(user: UserAccount, uid: string) {
  return {
    id: uid,
    role: 'user' as const,
    name: user.name,
    dob: user.dob,
    email: user.email,
    address: user.address,
    phone: user.phone,
    gender: user.gender,
    occupation: user.occupation,
    ...(user.studyingDetails ? { studyingDetails: user.studyingDetails } : {}),
    ...(user.employeeDetails ? { employeeDetails: user.employeeDetails } : {}),
    ...(user.avatar ? { avatar: user.avatar } : {}),
    createdAt: user.createdAt,
  };
}

function ownerProfileDocument(owner: OwnerAccount, uid: string) {
  return {
    id: uid,
    role: 'owner' as const,
    ownerName: owner.ownerName,
    email: owner.email,
    phone: owner.phone,
    ...(owner.avatar ? { avatar: owner.avatar } : {}),
    createdAt: owner.createdAt,
  };
}

function userFromProfile(
  uid: string,
  data: Record<string, unknown>,
  localUser?: UserAccount
): UserAccount | null {
  if (
    data.role !== 'user' ||
    typeof data.name !== 'string' ||
    typeof data.dob !== 'string' ||
    typeof data.email !== 'string' ||
    typeof data.address !== 'string' ||
    typeof data.phone !== 'string' ||
    !isGenderType(data.gender) ||
    !isOccupationType(data.occupation) ||
    typeof data.createdAt !== 'string'
  ) {
    return null;
  }

  return {
    id: uid,
    role: 'user',
    name: data.name,
    dob: data.dob,
    email: data.email,
    address: data.address,
    phone: data.phone,
    gender: data.gender,
    occupation: data.occupation,
    studyingDetails:
      typeof data.studyingDetails === 'object' && data.studyingDetails !== null
        ? (data.studyingDetails as UserAccount['studyingDetails'])
        : undefined,
    employeeDetails:
      typeof data.employeeDetails === 'object' && data.employeeDetails !== null
        ? (data.employeeDetails as UserAccount['employeeDetails'])
        : undefined,
    avatar:
      typeof data.avatar === 'object' && data.avatar !== null
        ? (data.avatar as UserAccount['avatar'])
        : undefined,
    createdAt: data.createdAt,
    ...(localUser?.passwordHash ? { passwordHash: localUser.passwordHash } : {}),
    ...(localUser?.passwordSalt ? { passwordSalt: localUser.passwordSalt } : {}),
  };
}

function ownerFromProfile(
  uid: string,
  data: Record<string, unknown>,
  localOwner?: OwnerAccount
): OwnerAccount | null {
  if (
    data.role !== 'owner' ||
    typeof data.ownerName !== 'string' ||
    typeof data.email !== 'string' ||
    typeof data.phone !== 'string' ||
    typeof data.createdAt !== 'string'
  ) {
    return null;
  }

  return {
    id: uid,
    role: 'owner',
    ownerName: data.ownerName,
    email: data.email,
    phone: data.phone,
    avatar:
      typeof data.avatar === 'object' && data.avatar !== null
        ? (data.avatar as OwnerAccount['avatar'])
        : undefined,
    createdAt: data.createdAt,
    ...(localOwner?.passwordHash ? { passwordHash: localOwner.passwordHash } : {}),
    ...(localOwner?.passwordSalt ? { passwordSalt: localOwner.passwordSalt } : {}),
  };
}

interface AppContextValue {
  ready: boolean;
  theme: ThemePalette;
  toggleTheme: () => void;
  role: UserRole | null;
  currentUser: UserAccount | null;
  currentOwner: OwnerAccount | null;
  pgs: PgHostel[];
  userFavourites: string[];
  compareIds: string[];
  reviews: PgReview[];
  notifications: AppNotificationItem[];
  unreadNotificationsCount: number;
  dailyQuote: DailyQuote;
  activeLocation: GeoPoint;
  locationPermissionGranted: boolean;
  locating: boolean;
  refreshGpsLocation: () => Promise<void>;
  setSearchLocationQuery: (query: string) => GeoPoint | null;
  setSearchLocationPoint: (point: GeoPoint) => void;
  signIn: (
    role: UserRole,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signUpUser: (input: UserSignUpInput) => Promise<{ ok: boolean; error?: string }>;
  signUpOwner: (input: OwnerSignUpInput) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUserProfile: (
    updates: Partial<
      Pick<
        UserAccount,
        'name' | 'dob' | 'address' | 'phone' | 'gender' | 'occupation' | 'studyingDetails' | 'employeeDetails' | 'avatar'
      >
    >
  ) => Promise<void>;
  updateOwnerProfile: (
    updates: Partial<Pick<OwnerAccount, 'ownerName' | 'phone' | 'avatar'>>
  ) => Promise<void>;
  toggleFavourite: (pgId: string) => Promise<void>;
  toggleCompare: (pgId: string) => void;
  clearCompare: () => void;
  addPgHostel: (input: NewPgInput) => Promise<PgHostel>;
  updatePgHostel: (pgId: string, updates: Partial<NewPgInput>) => Promise<void>;
  getOwnerFavouriteCount: (pgId: string) => number;
  addReview: (pgId: string, rating: number, comment: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  triggerQuoteNotificationNow: () => Promise<void>;
  getNearbyPgsForLocation: (location?: GeoPoint) => { pg: PgHostel; distanceKm: number }[];
  roommates: RoommateProfile[];
  addRoommatePost: (input: {
    preferredArea: string;
    budgetMax: number;
    lifestyleTags: string[];
    bio: string;
  }) => Promise<void>;
  connectRoommate: (id: string) => Promise<void>;
  enquiries: VisitEnquiry[];
  appointmentSyncError: string | null;
  submitVisitEnquiry: (
    pg: PgHostel,
    preferredSlot: string,
    sharingChoice: number,
    scheduledAt: string
  ) => Promise<boolean>;
  respondToVisitEnquiry: (enquiryId: string, status: 'approved' | 'declined') => Promise<void>;
  setVisitReminder: (
    enquiryId: string,
    minutesBefore: 30 | 60 | null
  ) => Promise<boolean>;
  chatMessages: ChatMessage[];
  sendPgMessage: (pg: PgHostel, text: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [owners, setOwners] = useState<OwnerAccount[]>([]);
  const [pgs, setPgs] = useState<PgHostel[]>([]);
  const [favouritesByUser, setFavouritesByUser] = useState<Record<string, string[]>>({});
  const [reviews, setReviews] = useState<PgReview[]>([]);
  const [notifications, setNotifications] = useState<AppNotificationItem[]>([]);
  const [role, setRole] = useState<UserRole | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [activeLocation, setActiveLocation] = useState<GeoPoint>(DEFAULT_CHENNAI_LOCATION);
  const [locationPermissionGranted, setLocationPermissionGranted] = useState(false);
  const [locating, setLocating] = useState(false);
  const [roommates, setRoommates] = useState<RoommateProfile[]>([]);
  const [enquiries, setEnquiries] = useState<VisitEnquiry[]>([]);
  const [appointmentSyncError, setAppointmentSyncError] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const enquiriesRef = useRef(enquiries);

  const dailyQuote = useMemo(() => getDailyQuoteForDate(new Date()), []);
  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

  const currentUser = useMemo(
    () => (role === 'user' && accountId ? users.find((u) => u.id === accountId) ?? null : null),
    [role, accountId, users]
  );

  const currentOwner = useMemo(
    () => (role === 'owner' && accountId ? owners.find((o) => o.id === accountId) ?? null : null),
    [role, accountId, owners]
  );

  const userFavourites = useMemo(
    () => (currentUser ? favouritesByUser[currentUser.id] ?? [] : []),
    [currentUser, favouritesByUser]
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [db, session, savedRoommates, savedEnquiries, savedChats] = await Promise.all([
        bootstrapDatabase(),
        loadSecureSession(),
        loadRoommates(),
        loadEnquiries(),
        loadChats(),
        firebaseAuth.authStateReady(),
      ]);
      if (!mounted) return;

      setUsers(db.users);
      setOwners(db.owners);
      setPgs(db.pgs);
      setFavouritesByUser(db.favouritesByUser);
      setReviews(db.reviews);
      setNotifications(db.notifications);
      setThemeMode(db.themeMode);
      setRoommates(savedRoommates);
      setEnquiries(savedEnquiries);
      setChatMessages(savedChats);

      if (session && firebaseAuth.currentUser?.uid === session.accountId) {
        const validUser =
          session.role === 'user' && db.users.some((u) => u.id === session.accountId);
        const validOwner =
          session.role === 'owner' && db.owners.some((o) => o.id === session.accountId);
        if (validUser || validOwner) {
          setRole(session.role);
          setAccountId(session.accountId);
        }
      }

      const sortedPgs = [...db.pgs].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      syncHomeScreenWidget(dailyQuote, sortedPgs[0]);

      await initializeNotifications();
      await scheduleDailyQuoteNotification(dailyQuote);

      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, [dailyQuote]);

  useEffect(() => {
    enquiriesRef.current = enquiries;
  }, [enquiries]);

  useEffect(() => {
    if (!role || !accountId) return;

    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    void firebaseAuth.authStateReady().then(() => {
      if (disposed) return;
      if (firebaseAuth.currentUser?.uid !== accountId) {
        setAppointmentSyncError('Sign in again to sync appointments with Firebase.');
        return;
      }

      const ownerView = role === 'owner';
      const appointmentsQuery = query(
        collection(firestore, 'appointments'),
        where(ownerView ? 'ownerId' : 'userId', '==', accountId)
      );
      unsubscribe = onSnapshot(
        appointmentsQuery,
        (snapshot) => {
          const previousById = new Map(enquiriesRef.current.map((item) => [item.id, item]));
          const remoteEnquiries = snapshot.docs.map((item) => {
            const remote = { ...item.data(), id: item.id } as VisitEnquiry;
            const previous = previousById.get(remote.id);
            return previous?.reminderNotificationId
              ? { ...remote, reminderNotificationId: previous.reminderNotificationId }
              : remote;
          });
          enquiriesRef.current = remoteEnquiries;
          setEnquiries(remoteEnquiries);
          setAppointmentSyncError(null);
          void saveEnquiries(remoteEnquiries).catch((error: unknown) => {
            console.error('Failed to cache synced appointments', error);
            setAppointmentSyncError('Appointments synced, but could not be cached on this device.');
          });
        },
        (error) => {
          console.error('Failed to sync appointments from Firebase', error);
          setAppointmentSyncError('Could not sync appointments. Check your connection and try again.');
        }
      );
    }).catch((error: unknown) => {
      console.error('Firebase authentication did not initialize', error);
      setAppointmentSyncError('Firebase sign-in is unavailable. Please sign in again.');
    });

    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, [accountId, role]);

  const refreshGpsLocation = useCallback(async () => {
    setLocating(true);
    try {
      const res = await detectCurrentLocation();
      setActiveLocation(res.location);
      setLocationPermissionGranted(res.permissionGranted);
    } finally {
      setLocating(false);
    }
  }, []);

  const setSearchLocationQuery = useCallback((query: string): GeoPoint | null => {
    const resolved = resolveLocalityByQuery(query);
    if (resolved) {
      setActiveLocation(resolved);
    }
    return resolved;
  }, []);

  const setSearchLocationPoint = useCallback((point: GeoPoint) => {
    setActiveLocation(point);
  }, []);

  const toggleTheme = useCallback(() => {
    hapticSelect();
    setThemeMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      saveThemeMode(next).catch(() => undefined);
      return next;
    });
  }, []);

  const signIn = useCallback(
    async (
      targetRole: UserRole,
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const normalized = email.trim().toLowerCase();
      const localUser = targetRole === 'user'
        ? users.find((user) => user.email.toLowerCase() === normalized)
        : undefined;
      const localOwner = targetRole === 'owner'
        ? owners.find((owner) => owner.email.toLowerCase() === normalized)
        : undefined;
      let legacyPasswordVerified = false;
      let authenticatedUser;

      try {
        authenticatedUser = (
          await signInWithEmailAndPassword(firebaseAuth, normalized, password)
        ).user;
      } catch (error) {
        const code = getFirebaseErrorCode(error);
        const localAccount = localUser ?? localOwner;
        if (
          (code !== 'auth/user-not-found' && code !== 'auth/invalid-credential') ||
          !localAccount?.passwordHash ||
          !localAccount.passwordSalt
        ) {
          return { ok: false, error: getFirebaseErrorMessage(error) };
        }

        legacyPasswordVerified = await verifyPassword(
          password,
          localAccount.passwordSalt,
          localAccount.passwordHash
        );
        if (!legacyPasswordVerified) {
          return { ok: false, error: 'Incorrect email or password.' };
        }

        try {
          authenticatedUser = (
            await createUserWithEmailAndPassword(firebaseAuth, normalized, password)
          ).user;
        } catch (createError) {
          return { ok: false, error: getFirebaseErrorMessage(createError) };
        }
      }

      try {
        const profileRef = doc(firestore, 'profiles', authenticatedUser.uid);
        const profileSnapshot = await getDoc(profileRef);
        let profileData: Record<string, unknown> | null = profileSnapshot.exists()
          ? profileSnapshot.data()
          : null;

        if (!profileData) {
          const localAccount = localUser ?? localOwner;
          if (!localAccount) {
            await signOut(firebaseAuth);
            return {
              ok: false,
              error: 'Your Firebase account has no app profile. Please contact support.',
            };
          }
          if (!legacyPasswordVerified) {
            legacyPasswordVerified = await verifyPassword(
              password,
              localAccount.passwordSalt ?? '',
              localAccount.passwordHash ?? ''
            );
          }
          if (!legacyPasswordVerified) {
            await signOut(firebaseAuth);
            return {
              ok: false,
              error: 'Your Firebase account has no app profile. Please contact support.',
            };
          }

          profileData =
            localAccount.role === 'user'
              ? userProfileDocument(localAccount, authenticatedUser.uid)
              : ownerProfileDocument(localAccount, authenticatedUser.uid);
          await setDoc(profileRef, profileData);
        }

        const profileRole = profileData.role;
        if (profileRole !== targetRole) {
          await signOut(firebaseAuth);
          return {
            ok: false,
            error: `This account is registered as a ${profileRole === 'owner' ? 'PG owner' : 'user'}.`,
          };
        }

        const now = new Date().toISOString();
        if (targetRole === 'user') {
          const account = userFromProfile(authenticatedUser.uid, profileData, localUser);
          if (!account) {
            await signOut(firebaseAuth);
            return { ok: false, error: 'Your Firebase user profile is incomplete.' };
          }
          const nextUsers = [
            ...users.filter(
              (user) => user.id !== account.id && user.email.toLowerCase() !== normalized
            ),
            account,
          ];
          setUsers(nextUsers);
          await saveUsers(nextUsers);
          setRole('user');
          setAccountId(account.id);
          await saveSecureSession({
            role: 'user',
            accountId: account.id,
            signedInAt: now,
          });
          refreshGpsLocation().catch(() => undefined);
        } else {
          const account = ownerFromProfile(authenticatedUser.uid, profileData, localOwner);
          if (!account) {
            await signOut(firebaseAuth);
            return { ok: false, error: 'Your Firebase owner profile is incomplete.' };
          }
          const nextOwners = [
            ...owners.filter(
              (owner) => owner.id !== account.id && owner.email.toLowerCase() !== normalized
            ),
            account,
          ];
          setOwners(nextOwners);
          await saveOwners(nextOwners);

          const ownerPgsSnapshot = await getDocs(
            query(collection(firestore, 'pgs'), where('ownerId', '==', account.id))
          );
          const existingPgIds = new Set(ownerPgsSnapshot.docs.map((item) => item.id));
          const legacyPgs = pgs.filter(
            (pg) => pg.ownerId === localOwner?.id && !existingPgIds.has(pg.id)
          );
          await Promise.all(
            legacyPgs.map((pg) =>
              setDoc(doc(firestore, 'pgs', pg.id), { ...pg, ownerId: account.id })
            )
          );

          setRole('owner');
          setAccountId(account.id);
          await saveSecureSession({
            role: 'owner',
            accountId: account.id,
            signedInAt: now,
          });
        }

        const cloudPgsSnapshot = await getDocs(collection(firestore, 'pgs'));
        const mergedPgs = new Map(pgs.map((pg) => [pg.id, pg]));
        for (const item of cloudPgsSnapshot.docs) {
          mergedPgs.set(item.id, { ...item.data(), id: item.id } as PgHostel);
        }
        const nextPgs = [...mergedPgs.values()];
        setPgs(nextPgs);
        await savePgs(nextPgs);
        return { ok: true };
      } catch (error) {
        await signOut(firebaseAuth);
        setRole(null);
        setAccountId(null);
        await saveSecureSession(null);
        return { ok: false, error: getFirebaseErrorMessage(error) };
      }
    },
    [users, owners, pgs, refreshGpsLocation]
  );

  const signUpUser = useCallback(
    async (input: UserSignUpInput): Promise<{ ok: boolean; error?: string }> => {
      const normalizedEmail = input.email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      let credential: UserCredential | null = null;
      let profileCreated = false;
      try {
        credential = await createUserWithEmailAndPassword(
          firebaseAuth,
          normalizedEmail,
          input.password
        );
        const newUser: UserAccount = {
          id: credential.user.uid,
          role: 'user',
          name: input.name.trim(),
          dob: input.dob,
          email: normalizedEmail,
          address: input.address.trim(),
          phone: input.phone.trim(),
          gender: input.gender,
          occupation: input.occupation,
          ...(input.occupation === 'Studying' && input.studyingDetails
            ? { studyingDetails: input.studyingDetails }
            : {}),
          ...(input.occupation === 'Employee' && input.employeeDetails
            ? { employeeDetails: input.employeeDetails }
            : {}),
          createdAt: new Date().toISOString(),
        };
        await setDoc(
          doc(firestore, 'profiles', credential.user.uid),
          userProfileDocument(newUser, credential.user.uid)
        );
        profileCreated = true;

        const nextUsers = [...users, newUser];
        const cloudPgsSnapshot = await getDocs(collection(firestore, 'pgs'));
        const mergedPgs = new Map(pgs.map((pg) => [pg.id, pg]));
        for (const item of cloudPgsSnapshot.docs) {
          mergedPgs.set(item.id, { ...item.data(), id: item.id } as PgHostel);
        }
        const nextPgs = [...mergedPgs.values()];
        setUsers(nextUsers);
        setPgs(nextPgs);
        await saveUsers(nextUsers);
        await savePgs(nextPgs);
        setRole('user');
        setAccountId(newUser.id);
        await saveSecureSession({
          role: 'user',
          accountId: newUser.id,
          signedInAt: newUser.createdAt,
        });
        refreshGpsLocation().catch(() => undefined);
        return { ok: true };
      } catch (error) {
        if (credential?.user && !profileCreated) {
          try {
            await deleteUser(credential.user);
          } catch (cleanupError) {
            return {
              ok: false,
              error: `${getFirebaseErrorMessage(error)} Account cleanup also failed: ${getFirebaseErrorMessage(cleanupError)}`,
            };
          }
        }
        return { ok: false, error: getFirebaseErrorMessage(error) };
      }
    },
    [users, pgs, refreshGpsLocation]
  );

  const pushNewPgBroadcast = useCallback(
    async (pg: PgHostel, existingNotifications: AppNotificationItem[]) => {
      const body = await sendNewPgNotification(pg);
      const item: AppNotificationItem = {
        id: generateId('notif'),
        title: 'New PG Hostel Listed',
        body,
        type: 'new_pg',
        pgId: pg.id,
        createdAt: new Date().toISOString(),
        read: false,
      };
      const nextNotifications = [item, ...existingNotifications].slice(0, 30);
      setNotifications(nextNotifications);
      await saveNotifications(nextNotifications);
      syncHomeScreenWidget(dailyQuote, pg);
    },
    [dailyQuote]
  );

  const signUpOwner = useCallback(
    async (input: OwnerSignUpInput): Promise<{ ok: boolean; error?: string }> => {
      const normalizedEmail = input.email.trim().toLowerCase();
      if (owners.some((o) => o.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'A PG Owner account with this email already exists.' };
      }

      let credential: UserCredential | null = null;
      let profileCreated = false;
      try {
        credential = await createUserWithEmailAndPassword(
          firebaseAuth,
          normalizedEmail,
          input.password
        );
        const ownerId = credential.user.uid;
        const now = new Date().toISOString();
        const newOwner: OwnerAccount = {
          id: ownerId,
          role: 'owner',
          ownerName: input.ownerName.trim(),
          email: normalizedEmail,
          phone: input.phone.trim(),
          createdAt: now,
        };
        const newPg: PgHostel = {
          id: generateId('pg'),
          ownerId,
          name: input.pgName.trim(),
          contact: input.pgContact.trim(),
          email: normalizedEmail,
          area: input.pgArea.trim(),
          city: input.pgCity.trim() || 'Chennai',
          address: input.pgAddress.trim(),
          latitude: input.latitude,
          longitude: input.longitude,
          rentMin: input.rentMin,
          rentMax: input.rentMax,
          gender: input.gender,
          sharing: input.sharing,
          roomType: input.roomType,
          food: input.food,
          features: input.features,
          photos:
            input.photos.length > 0
              ? input.photos
              : [{ id: generateId('ph'), assetKey: 'exterior' }],
          verified: true,
          depositMonths: 1,
          createdAt: now,
          updatedAt: now,
        };

        await setDoc(
          doc(firestore, 'profiles', ownerId),
          ownerProfileDocument(newOwner, ownerId)
        );
        profileCreated = true;
        await setDoc(doc(firestore, 'pgs', newPg.id), newPg);

        const nextOwners = [...owners, newOwner];
        const nextPgs = [newPg, ...pgs];
        setOwners(nextOwners);
        setPgs(nextPgs);
        await Promise.all([saveOwners(nextOwners), savePgs(nextPgs)]);
        setRole('owner');
        setAccountId(ownerId);
        await saveSecureSession({
          role: 'owner',
          accountId: ownerId,
          signedInAt: now,
        });

        await pushNewPgBroadcast(newPg, notifications);
        return { ok: true };
      } catch (error) {
        if (credential?.user && !profileCreated) {
          try {
            await deleteUser(credential.user);
          } catch (cleanupError) {
            return {
              ok: false,
              error: `${getFirebaseErrorMessage(error)} Account cleanup also failed: ${getFirebaseErrorMessage(cleanupError)}`,
            };
          }
        }
        if (profileCreated) {
          return {
            ok: false,
            error: `Your owner account was created, but the PG listing could not sync. Sign in and try adding the listing again. ${getFirebaseErrorMessage(error)}`,
          };
        }
        return { ok: false, error: getFirebaseErrorMessage(error) };
      }
    },
    [owners, pgs, notifications, pushNewPgBroadcast]
  );

  const logout = useCallback(async () => {
    await signOut(firebaseAuth);
    setRole(null);
    setAccountId(null);
    setCompareIds([]);
    await saveSecureSession(null);
  }, []);

  const updateUserProfile = useCallback(
    async (
      updates: Partial<
        Pick<
          UserAccount,
          'name' | 'dob' | 'address' | 'phone' | 'gender' | 'occupation' | 'studyingDetails' | 'employeeDetails' | 'avatar'
        >
      >
    ) => {
      if (!currentUser) return;
      const nextUsers = users.map((u) =>
        u.id === currentUser.id ? { ...u, ...updates } : u
      );
      const updatedUser = nextUsers.find((user) => user.id === currentUser.id);
      if (updatedUser && firebaseAuth.currentUser?.uid === currentUser.id) {
        await setDoc(
          doc(firestore, 'profiles', currentUser.id),
          userProfileDocument(updatedUser, currentUser.id),
          { merge: true }
        );
      }
      setUsers(nextUsers);
      await saveUsers(nextUsers);
    },
    [currentUser, users]
  );

  const updateOwnerProfile = useCallback(
    async (updates: Partial<Pick<OwnerAccount, 'ownerName' | 'phone' | 'avatar'>>) => {
      if (!currentOwner) return;
      const nextOwners = owners.map((o) =>
        o.id === currentOwner.id ? { ...o, ...updates } : o
      );
      const updatedOwner = nextOwners.find((owner) => owner.id === currentOwner.id);
      if (updatedOwner && firebaseAuth.currentUser?.uid === currentOwner.id) {
        await setDoc(
          doc(firestore, 'profiles', currentOwner.id),
          ownerProfileDocument(updatedOwner, currentOwner.id),
          { merge: true }
        );
      }
      setOwners(nextOwners);
      await saveOwners(nextOwners);
    },
    [currentOwner, owners]
  );

  const toggleFavourite = useCallback(
    async (pgId: string) => {
      if (!currentUser) return;
      const existing = favouritesByUser[currentUser.id] ?? [];
      const nextList = existing.includes(pgId)
        ? existing.filter((id) => id !== pgId)
        : [...existing, pgId];
      const nextMap = { ...favouritesByUser, [currentUser.id]: nextList };
      setFavouritesByUser(nextMap);
      await saveFavourites(nextMap);
    },
    [currentUser, favouritesByUser]
  );

  const toggleCompare = useCallback((pgId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(pgId)) return prev.filter((id) => id !== pgId);
      if (prev.length >= 4) return [...prev.slice(1), pgId];
      return [...prev, pgId];
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
  }, []);

  const addPgHostel = useCallback(
    async (input: NewPgInput): Promise<PgHostel> => {
      const ownerId = currentOwner?.id ?? 'owner_demo_01';
      const now = new Date().toISOString();
      const newPg: PgHostel = {
        id: generateId('pg'),
        ownerId,
        name: input.name.trim(),
        contact: input.contact.trim(),
        email: input.email.trim(),
        area: input.area.trim(),
        city: input.city.trim() || 'Chennai',
        address: input.address.trim(),
        latitude: input.latitude,
        longitude: input.longitude,
        rentMin: input.rentMin,
        rentMax: input.rentMax,
        gender: input.gender,
        sharing: input.sharing,
        roomType: input.roomType,
        food: input.food,
        features: input.features,
        photos:
          input.photos.length > 0
            ? input.photos
            : [{ id: generateId('ph'), assetKey: 'exterior' }],
        verified: true,
        depositMonths: 1,
        createdAt: now,
        updatedAt: now,
      };
      const nextPgs = [newPg, ...pgs];
      if (firebaseAuth.currentUser?.uid === ownerId) {
        await setDoc(doc(firestore, 'pgs', newPg.id), newPg);
      }
      setPgs(nextPgs);
      await savePgs(nextPgs);
      await pushNewPgBroadcast(newPg, notifications);
      return newPg;
    },
    [currentOwner, pgs, notifications, pushNewPgBroadcast]
  );

  const updatePgHostel = useCallback(
    async (pgId: string, updates: Partial<NewPgInput>) => {
      const now = new Date().toISOString();
      const nextPgs = pgs.map((pg) =>
        pg.id === pgId
          ? {
              ...pg,
              ...updates,
              updatedAt: now,
            }
          : pg
      );
      const updatedPg = nextPgs.find((pg) => pg.id === pgId);
      if (updatedPg && firebaseAuth.currentUser?.uid === updatedPg.ownerId) {
        await setDoc(doc(firestore, 'pgs', pgId), updatedPg);
      }
      setPgs(nextPgs);
      await savePgs(nextPgs);
      const updated = nextPgs.find((p) => p.id === pgId);
      if (updated) {
        syncHomeScreenWidget(dailyQuote, updated);
      }
    },
    [pgs, dailyQuote]
  );

  const getOwnerFavouriteCount = useCallback(
    (pgId: string): number => countPgFavouritesAnonymously(pgId, favouritesByUser),
    [favouritesByUser]
  );

  const addReview = useCallback(
    async (pgId: string, rating: number, comment: string) => {
      if (!currentUser) return;
      const newReview: PgReview = {
        id: generateId('rev'),
        pgId,
        authorAlias: `Verified Resident • ${currentUser.occupation === 'Studying' ? 'Student' : 'Employee'}`,
        authorOccupation: currentUser.occupation,
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      };
      const nextReviews = [newReview, ...reviews];
      setReviews(nextReviews);
      await saveReviews(nextReviews);
    },
    [currentUser, reviews]
  );

  const markAllNotificationsRead = useCallback(async () => {
    const next = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(next);
    await saveNotifications(next);
  }, [notifications]);

  const triggerQuoteNotificationNow = useCallback(async () => {
    hapticTap();
    await triggerInstantDailyQuoteNotification(dailyQuote);
  }, [dailyQuote]);

  const addRoommatePost = useCallback(
    async (input: {
      preferredArea: string;
      budgetMax: number;
      lifestyleTags: string[];
      bio: string;
    }) => {
      if (!currentUser) return;
      const firstName = currentUser.name.split(' ')[0];
      const newCard: RoommateProfile = {
        id: generateId('rm'),
        alias: `${firstName} • ${currentUser.occupation}`,
        occupation: currentUser.occupation,
        gender: currentUser.gender,
        preferredArea: input.preferredArea,
        budgetMax: input.budgetMax,
        lifestyleTags: input.lifestyleTags,
        bio: input.bio,
        createdAt: new Date().toISOString(),
      };
      const next = [newCard, ...roommates];
      setRoommates(next);
      await saveRoommates(next);
    },
    [currentUser, roommates]
  );

  const connectRoommate = useCallback(
    async (id: string) => {
      const next = roommates.map((r) => (r.id === id ? { ...r, connected: true } : r));
      setRoommates(next);
      await saveRoommates(next);
    },
    [roommates]
  );

  const submitVisitEnquiry = useCallback(
    async (
      pg: PgHostel,
      preferredSlot: string,
      sharingChoice: number,
      scheduledAt: string
    ): Promise<boolean> => {
      if (!currentUser || firebaseAuth.currentUser?.uid !== currentUser.id) return false;
      hapticSuccess();
      const entry: VisitEnquiry = {
        id: generateId('enq'),
        pgId: pg.id,
        ownerId: pg.ownerId,
        pgName: pg.name,
        userId: currentUser.id,
        preferredSlot,
        scheduledAt,
        sharingChoice,
        note: '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(firestore, 'appointments', entry.id), entry);
      const next = [entry, ...enquiries];
      setEnquiries(next);
      enquiriesRef.current = next;
      await saveEnquiries(next);
      return true;
    },
    [currentUser, enquiries]
  );

  const respondToVisitEnquiry = useCallback(
    async (enquiryId: string, status: 'approved' | 'declined') => {
      if (!currentOwner) return;
      const enquiry = enquiries.find((item) => item.id === enquiryId);
      if (!enquiry || (enquiry.ownerId && enquiry.ownerId !== currentOwner.id)) return;
      const pg = pgs.find((item) => item.id === enquiry.pgId);
      if (!pg || pg.ownerId !== currentOwner.id || (enquiry.status ?? 'pending') !== 'pending') {
        return;
      }

      const next = enquiries.map((item) =>
        item.id === enquiryId
          ? { ...item, status, respondedAt: new Date().toISOString() }
          : item
      );
      const updated = next.find((item) => item.id === enquiryId);
      if (!updated) return;
      await updateDoc(doc(firestore, 'appointments', enquiryId), {
        status: updated.status,
        respondedAt: updated.respondedAt,
      });
      setEnquiries(next);
      enquiriesRef.current = next;
      await saveEnquiries(next);
    },
    [currentOwner, enquiries, pgs]
  );

  const setVisitReminder = useCallback(
    async (enquiryId: string, minutesBefore: 30 | 60 | null): Promise<boolean> => {
      if (!currentUser) return false;
      const enquiry = enquiries.find(
        (item) => item.id === enquiryId && item.userId === currentUser.id
      );
      if (!enquiry || (enquiry.status ?? 'pending') !== 'approved' || !enquiry.scheduledAt) {
        return false;
      }

      if (minutesBefore === null) {
        await updateDoc(doc(firestore, 'appointments', enquiryId), {
          reminderMinutes: deleteField(),
        });
        await cancelVisitReminder(enquiry.reminderNotificationId);
        const next = enquiries.map((item) =>
          item.id === enquiryId
            ? { ...item, reminderMinutes: undefined, reminderNotificationId: undefined }
            : item
        );
        setEnquiries(next);
        enquiriesRef.current = next;
        await saveEnquiries(next);
        return true;
      }

      const notificationId = await scheduleVisitReminder(
        enquiry.pgName,
        enquiry.scheduledAt,
        minutesBefore,
        enquiry.id
      );
      if (!notificationId) return false;

      try {
        await updateDoc(doc(firestore, 'appointments', enquiryId), {
          reminderMinutes: minutesBefore,
        });
      } catch (error) {
        await cancelVisitReminder(notificationId);
        throw error;
      }
      await cancelVisitReminder(enquiry.reminderNotificationId);
      const next = enquiries.map((item) =>
        item.id === enquiryId
          ? { ...item, reminderMinutes: minutesBefore, reminderNotificationId: notificationId }
          : item
      );
      setEnquiries(next);
      enquiriesRef.current = next;
      await saveEnquiries(next);
      return true;
    },
    [currentUser, enquiries]
  );

  const sendPgMessage = useCallback(
    async (pg: PgHostel, text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      hapticTap();

      const senderRole: UserRole = currentOwner ? 'owner' : 'user';
      const senderName = currentOwner
        ? currentOwner.ownerName
        : currentUser?.name.split(' ')[0] ?? 'Resident';

      const msg: ChatMessage = {
        id: generateId('msg'),
        pgId: pg.id,
        senderRole,
        senderName,
        text: cleaned,
        createdAt: new Date().toISOString(),
      };

      const updated = [...chatMessages, msg];

      if (senderRole === 'user') {
        const lower = cleaned.toLowerCase();
        let replyText = `Thanks for reaching out to ${pg.name}! Rent is Rs. ${pg.rentMin.toLocaleString(
          'en-IN'
        )} - Rs. ${pg.rentMax.toLocaleString('en-IN')} (${pg.sharing.join(
          ', '
        )} sharing, ${pg.roomType}, ${pg.food}). Feel free to call +91 ${pg.contact} or book a visit anytime.`;

        if (lower.includes('visit') || lower.includes('see') || lower.includes('tour')) {
          replyText = `You are welcome to visit ${pg.name} at ${pg.address} between 10 AM and 7 PM. Call +91 ${pg.contact} when you arrive!`;
        } else if (lower.includes('food') || lower.includes('meal')) {
          replyText = `${pg.name} is listed as "${pg.food}". Amenities include ${pg.features
            .slice(0, 4)
            .join(', ')}.`;
        } else if (lower.includes('deposit') || lower.includes('advance')) {
          replyText = `Standard security deposit is ${pg.depositMonths ?? 1} month rent, refundable upon move-out.`;
        }

        replyText += ' Safety notice: Do not pay advance money or an appointment/booking amount. The app is not responsible for payments made to owners.';

        const autoReply: ChatMessage = {
          id: generateId('msg_reply'),
          pgId: pg.id,
          senderRole: 'owner',
          senderName: `${pg.name} Owner`,
          text: replyText,
          createdAt: new Date(Date.now() + 300).toISOString(),
        };
        const withReply = [...updated, autoReply];
        setChatMessages(withReply);
        await saveChats(withReply);
      } else {
        setChatMessages(updated);
        await saveChats(updated);
      }
    },
    [chatMessages, currentOwner, currentUser]
  );

  const getNearbyPgsForLocation = useCallback(
    (location: GeoPoint = activeLocation): { pg: PgHostel; distanceKm: number }[] => {
      const areaLower = location.area.trim().toLowerCase();
      const cityLower = location.city.trim().toLowerCase();

      // If custom unknown locality with zero coordinates (e.g. user searches a locality with no PGs)
      if (location.latitude === 0 && location.longitude === 0) {
        const textMatches = pgs.filter(
          (pg) =>
            pg.area.toLowerCase().includes(areaLower) ||
            pg.address.toLowerCase().includes(areaLower) ||
            pg.city.toLowerCase().includes(areaLower)
        );
        return textMatches.map((pg) => ({ pg, distanceKm: 1.5 }));
      }

      const withDistance = pgs.map((pg) => ({
        pg,
        distanceKm: haversineDistanceKm(
          location.latitude,
          location.longitude,
          pg.latitude,
          pg.longitude
        ),
      }));

      // Nearby radius: 8.5km around detected/selected location OR exact area/city text match within 18km
      const nearby = withDistance.filter(({ pg, distanceKm }) => {
        const areaMatch =
          areaLower.length > 0 &&
          (pg.area.toLowerCase().includes(areaLower) ||
            pg.address.toLowerCase().includes(areaLower));
        if (areaMatch) return true;
        if (distanceKm <= 8.5) return true;
        if (cityLower && pg.city.toLowerCase() === cityLower && location.detectedFromGps) {
          return distanceKm <= 15;
        }
        return false;
      });

      return nearby.sort((a, b) => a.distanceKm - b.distanceKm);
    },
    [activeLocation, pgs]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      theme,
      toggleTheme,
      role,
      currentUser,
      currentOwner,
      pgs,
      userFavourites,
      compareIds,
      reviews,
      notifications,
      unreadNotificationsCount,
      dailyQuote,
      activeLocation,
      locationPermissionGranted,
      locating,
      refreshGpsLocation,
      setSearchLocationQuery,
      setSearchLocationPoint,
      signIn,
      signUpUser,
      signUpOwner,
      logout,
      updateUserProfile,
      updateOwnerProfile,
      toggleFavourite,
      toggleCompare,
      clearCompare,
      addPgHostel,
      updatePgHostel,
      getOwnerFavouriteCount,
      addReview,
      markAllNotificationsRead,
      triggerQuoteNotificationNow,
      getNearbyPgsForLocation,
      roommates,
      addRoommatePost,
      connectRoommate,
      enquiries,
      submitVisitEnquiry,
      respondToVisitEnquiry,
      setVisitReminder,
      appointmentSyncError,
      chatMessages,
      sendPgMessage,
    }),
    [
      ready,
      theme,
      toggleTheme,
      role,
      currentUser,
      currentOwner,
      pgs,
      userFavourites,
      compareIds,
      reviews,
      notifications,
      unreadNotificationsCount,
      dailyQuote,
      activeLocation,
      locationPermissionGranted,
      locating,
      refreshGpsLocation,
      setSearchLocationQuery,
      setSearchLocationPoint,
      signIn,
      signUpUser,
      signUpOwner,
      logout,
      updateUserProfile,
      updateOwnerProfile,
      toggleFavourite,
      toggleCompare,
      clearCompare,
      addPgHostel,
      updatePgHostel,
      getOwnerFavouriteCount,
      addReview,
      markAllNotificationsRead,
      triggerQuoteNotificationNow,
      getNearbyPgsForLocation,
      roommates,
      addRoommatePost,
      connectRoommate,
      enquiries,
      submitVisitEnquiry,
      respondToVisitEnquiry,
      setVisitReminder,
      appointmentSyncError,
      chatMessages,
      sendPgMessage,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
