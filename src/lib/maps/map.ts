/** MapLocation interface. */
/** Module for map (lib/maps/map.ts). */
export interface MapLocation {
  latitude: number;
  longitude: number;
}

/** ParkingLocation interface. */
export interface ParkingLocation extends MapLocation {
  id?: string | null;
  name: string;
  note?: string | null;
}

/** Accept only a full http(s) URL from the Map block; blank or unsafe values hide the link. */
export function mapLinkUrl(value: unknown): string | null {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return null;

  try {
    const url = new URL(raw);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

/** Free OpenFreeMap styles; no API key, account or watermark. */
export const MAP_STYLE_URLS = {
  light: 'https://tiles.openfreemap.org/styles/positron',
  dark: 'https://tiles.openfreemap.org/styles/dark',
} as const;

/**
 * validCoordinate.
 * @param value - The value parameter.
 * @param min - The min parameter.
 * @param max - The max parameter.
 */
function validCoordinate(value: unknown, min: number, max: number): number | null {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) && number >= min && number <= max ? number : null;
}

/** Accepts only a complete Map block pin; incomplete rows do not render a map. */
export function resolveMapLocation(value?: {
  latitude?: unknown;
  longitude?: unknown;
} | null): MapLocation | null {
  const latitude = validCoordinate(value?.latitude, -90, 90);
  const longitude = validCoordinate(value?.longitude, -180, 180);
  return latitude === null || longitude === null ? null : { latitude, longitude };
}

/** Resolve only complete parking rows so a half-filled CMS row never places a pin. */
export function resolveParkingLocations(value: unknown): ParkingLocation[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((row) => {
    if (!row || typeof row !== 'object') return [];
    const record = row as Record<string, unknown>;
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    const latitude = validCoordinate(record.latitude, -90, 90);
    const longitude = validCoordinate(record.longitude, -180, 180);
    if (!name || latitude === null || longitude === null) return [];

    const note = typeof record.note === 'string' ? record.note.trim() : '';
    return [{
      id: typeof record.id === 'string' ? record.id : null,
      name,
      latitude,
      longitude,
      note: note || null,
    }];
  });
}

/** Build a Google Maps pin URL for a specific latitude/longitude coordinate. */
export function googleMapsPointUrl(location: MapLocation): string {
  return `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
}

/** Build an Apple Maps pin URL for a specific latitude/longitude coordinate. */
export function appleMapsPointUrl(location: MapLocation): string {
  return `https://maps.apple.com/?q=${location.latitude},${location.longitude}`;
}
