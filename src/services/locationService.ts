import * as Location from 'expo-location';
import { GeoPoint } from '../types/models';

export interface PresetLocality {
  area: string;
  city: string;
  latitude: number;
  longitude: number;
}

export const PRESET_LOCALITIES: PresetLocality[] = [
  { area: 'Pallavaram', city: 'Chennai', latitude: 12.9675, longitude: 80.1491 },
  { area: 'Maduravoyal', city: 'Chennai', latitude: 13.0658, longitude: 80.1636 },
  { area: 'Guindy', city: 'Chennai', latitude: 13.0067, longitude: 80.2206 },
  { area: 'Adyar', city: 'Chennai', latitude: 13.0012, longitude: 80.2565 },
  { area: 'Velachery', city: 'Chennai', latitude: 12.9815, longitude: 80.218 },
  { area: 'OMR Thoraipakkam', city: 'Chennai', latitude: 12.9416, longitude: 80.2362 },
  { area: 'Anna Nagar', city: 'Chennai', latitude: 13.085, longitude: 80.2101 },
  { area: 'Tambaram', city: 'Chennai', latitude: 12.9249, longitude: 80.1 },
  { area: 'T. Nagar', city: 'Chennai', latitude: 13.0418, longitude: 80.2341 },
  { area: 'Porur', city: 'Chennai', latitude: 13.0382, longitude: 80.1565 },
  { area: 'Koramangala', city: 'Bengaluru', latitude: 12.9352, longitude: 77.6245 },
  { area: 'Madhapur', city: 'Hyderabad', latitude: 17.4483, longitude: 78.3915 },
];

export const DEFAULT_CHENNAI_LOCATION: GeoPoint = {
  area: 'Pallavaram',
  city: 'Chennai',
  fullLabel: 'Pallavaram, Chennai',
  latitude: 12.9675,
  longitude: 80.1491,
  detectedFromGps: false,
};

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export async function detectCurrentLocation(): Promise<{
  location: GeoPoint;
  permissionGranted: boolean;
}> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return {
        location: DEFAULT_CHENNAI_LOCATION,
        permissionGranted: false,
      };
    }

    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const { latitude, longitude } = pos.coords;
    let area = 'Current Location';
    let city = 'Chennai';

    try {
      const geocoded = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (geocoded.length > 0) {
        const place = geocoded[0];
        area =
          place.district ||
          place.subregion ||
          place.name ||
          place.street ||
          'Current Location';
        city = place.city || place.region || 'Chennai';
      }
    } catch {
      // Geocoding can fail on emulators without Play Services; keep GPS coords cleanly
    }

    return {
      location: {
        area,
        city,
        fullLabel: area === city ? area : `${area}, ${city}`,
        latitude,
        longitude,
        detectedFromGps: true,
      },
      permissionGranted: true,
    };
  } catch {
    return {
      location: DEFAULT_CHENNAI_LOCATION,
      permissionGranted: false,
    };
  }
}

export function resolveLocalityByQuery(query: string): GeoPoint | null {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) return null;

  const matchedPreset = PRESET_LOCALITIES.find(
    (loc) =>
      loc.area.toLowerCase().includes(cleaned) ||
      loc.city.toLowerCase().includes(cleaned) ||
      `${loc.area}, ${loc.city}`.toLowerCase().includes(cleaned)
  );

  if (matchedPreset) {
    return {
      area: matchedPreset.area,
      city: matchedPreset.city,
      fullLabel: `${matchedPreset.area}, ${matchedPreset.city}`,
      latitude: matchedPreset.latitude,
      longitude: matchedPreset.longitude,
      detectedFromGps: false,
    };
  }

  // Custom area query (e.g., searching a place with zero PGs triggers "No PG hostels available in this location.")
  return {
    area: query.trim(),
    city: '',
    fullLabel: query.trim(),
    latitude: 0,
    longitude: 0,
    detectedFromGps: false,
  };
}
