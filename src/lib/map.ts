export interface MapLocation {
  latitude: number;
  longitude: number;
}

export interface ParkingLocation extends MapLocation {
  id?: string | null;
  name: string;
  note?: string | null;
}

/** The seeded shop pin for 44 Beach Grove Road Unit 3, Charlottetown. */
export const MAP_LOCATION: MapLocation = {
  latitude: 46.25610482817647,
  longitude: -63.15761984423365,
};

/** The shop's public map listings, written into the seeded Map block. */
export const GOOGLE_MAPS_PLACE_URL =
  'https://www.google.com/maps/place/Your+Seamstress+and+Embroidery/@46.2560529,-63.1601411,17z/data=!3m1!4b1!4m6!3m5!1s0x4b5fb78a8820efaf:0x499b6460dccc5b6f!8m2!3d46.2560529!4d-63.1575662!16s%2Fg%2F11x8ksz0qw?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D';

/** Apple Maps place URL for the shop listing. */
export const APPLE_MAPS_PLACE_URL =
  'https://maps.apple.com/place?place-id=I4162EC0A7C3A4C4F&address=44+Beach+Grove+Rd%2C+Charlottetown+PE+C1E+1Y5%2C+Canada&coordinate=46.256023%2C-63.157605&name=Your+Seamstress&_provider=9902';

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

/** Seed helper for the initial Map block value; runtime links come from the block. */
export function googleMapsUrl(location: MapLocation) {
  const { latitude, longitude } = location;
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}

/** Build a Google Maps search URL for a street address. */
export function googleMapsSearchUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`;
}

/** Seed helper for the initial Map block value; runtime links come from the block. */
export function appleMapsUrl(location: MapLocation) {
  const { latitude, longitude } = location;
  return `https://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=d`;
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
