export type UserRole = 'user' | 'owner';
export type GenderType = 'Male' | 'Female' | 'Other';
export type PgGenderType = 'Boys' | 'Girls' | 'Unisex';
export type OccupationType = 'Studying' | 'Employee';
export type RoomType = 'AC' | 'Non-AC' | 'AC & Non-AC';
export type FoodOption = 'With food' | 'Without food';
export type SharingOption = 1 | 2 | 3 | 4 | 5;

export interface StudyingDetails {
  institutionName: string;
  courseDegree: string;
  yearOfStudy: string;
}

export interface EmployeeDetails {
  yearsOfExperience: string;
  companyName: string;
}

export interface AvatarConfig {
  uri?: string;
  presetId?: string;
}

export interface UserAccount {
  id: string;
  role: 'user';
  name: string;
  dob: string; // ISO YYYY-MM-DD
  email: string;
  address: string;
  phone: string; // 10 digits
  gender: GenderType;
  occupation: OccupationType;
  studyingDetails?: StudyingDetails;
  employeeDetails?: EmployeeDetails;
  avatar?: AvatarConfig;
  passwordHash?: string;
  passwordSalt?: string;
  createdAt: string;
}

export interface OwnerAccount {
  id: string;
  role: 'owner';
  ownerName: string;
  email: string;
  phone: string;
  avatar?: AvatarConfig;
  passwordHash?: string;
  passwordSalt?: string;
  createdAt: string;
}

export interface PgPhoto {
  id: string;
  uri?: string; // file:// or https://
  assetKey?: 'exterior' | 'room_ac' | 'room_single' | 'dining' | 'amenities';
}

export interface PgReview {
  id: string;
  pgId: string;
  authorAlias: string; // anonymized alias for privacy
  authorOccupation: OccupationType;
  rating: number; // 1..5
  comment: string;
  createdAt: string;
}

export interface PgHostel {
  id: string;
  ownerId: string;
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
  verified?: boolean;
  isFeaturedOfWeek?: boolean;
  depositMonths?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DailyQuote {
  id: string;
  dateKey: string; // YYYY-MM-DD
  text: string;
  author: string;
  category: string;
}

export interface AppNotificationItem {
  id: string;
  title: string;
  body: string;
  type: 'new_pg' | 'daily_quote';
  pgId?: string;
  createdAt: string;
  read: boolean;
}

export interface PgFilterState {
  search: string;
  gender: 'All' | PgGenderType;
  roomType: 'All' | 'AC' | 'Non-AC';
  food: 'All' | FoodOption;
  sharing: SharingOption | null;
  maxRent: number | null;
  minRent: number | null;
}

export interface GeoPoint {
  area: string;
  city: string;
  fullLabel: string;
  latitude: number;
  longitude: number;
  detectedFromGps?: boolean;
}

export interface RoommateProfile {
  id: string;
  alias: string;
  occupation: OccupationType;
  gender: GenderType;
  preferredArea: string;
  budgetMax: number;
  lifestyleTags: string[];
  bio: string;
  connected?: boolean;
  createdAt: string;
}

export interface VisitEnquiry {
  id: string;
  pgId: string;
  ownerId?: string;
  pgName: string;
  userId: string;
  preferredSlot: string;
  scheduledAt?: string;
  sharingChoice: number;
  note: string;
  status?: 'pending' | 'approved' | 'declined';
  respondedAt?: string;
  reminderMinutes?: 30 | 60;
  reminderNotificationId?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  pgId: string;
  senderRole: UserRole;
  senderName: string;
  text: string;
  createdAt: string;
}
