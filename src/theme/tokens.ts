export interface ThemePalette {
  mode: 'light' | 'dark';
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  shadow: string;
  heroGradient: [string, string, string];
  quoteGradient: [string, string];
}

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  bg: '#F4F7F5',
  surface: '#FFFFFF',
  surfaceElevated: '#ECF3EF',
  surfaceMuted: '#E4ECE7',
  primary: '#0D6E4F',
  primaryDark: '#064733',
  primarySoft: '#DCFCE7',
  accent: '#D97706',
  accentSoft: '#FEF3C7',
  danger: '#E11D48',
  dangerSoft: '#FFE4E6',
  success: '#15803D',
  successSoft: '#DCFCE7',
  text: '#0E1F19',
  textSecondary: '#465D54',
  textMuted: '#72877E',
  border: '#D6E2DC',
  shadow: '#092B1F',
  heroGradient: ['#064733', '#0D6E4F', '#148A64'],
  quoteGradient: ['#0F5132', '#198754'],
};

export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  bg: '#09120F',
  surface: '#111E19',
  surfaceElevated: '#172922',
  surfaceMuted: '#1E342B',
  primary: '#22C58B',
  primaryDark: '#109A6A',
  primarySoft: '#11382A',
  accent: '#FBBF24',
  accentSoft: '#3B2C10',
  danger: '#FB7185',
  dangerSoft: '#3F1420',
  success: '#4ADE80',
  successSoft: '#123824',
  text: '#EDF7F2',
  textSecondary: '#A8C0B6',
  textMuted: '#728B81',
  border: '#20382F',
  shadow: '#000000',
  heroGradient: ['#0A2E21', '#0D4A35', '#116B4C'],
  quoteGradient: ['#0C3B2B', '#145940'],
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
} as const;

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;
