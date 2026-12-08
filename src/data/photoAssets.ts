import { ImageSource } from 'expo-image';
import { PgPhoto } from '../types/models';

const BUNDLED_ASSETS: Record<NonNullable<PgPhoto['assetKey']>, ImageSource> = {
  exterior: require('../../assets/pgs/pg_exterior.jpg'),
  room_ac: require('../../assets/pgs/pg_room_ac.jpg'),
  room_single: require('../../assets/pgs/pg_room_single.jpg'),
  dining: require('../../assets/pgs/pg_dining.jpg'),
  amenities: require('../../assets/pgs/pg_amenities.jpg'),
};

export const ASSET_KEYS: NonNullable<PgPhoto['assetKey']>[] = [
  'exterior',
  'room_ac',
  'room_single',
  'dining',
  'amenities',
];

export function resolvePgPhotoSource(photo?: PgPhoto): ImageSource {
  if (!photo) return BUNDLED_ASSETS.exterior;
  if (photo.uri) return { uri: photo.uri };
  if (photo.assetKey && BUNDLED_ASSETS[photo.assetKey]) {
    return BUNDLED_ASSETS[photo.assetKey];
  }
  return BUNDLED_ASSETS.exterior;
}
