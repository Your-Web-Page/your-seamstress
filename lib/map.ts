export interface MapLocation {
  latitude: number;
  longitude: number;
}

/**
 * The default shop pin for 44 Beach Grove Road Unit 3, Charlottetown. The Map
 * block owns the live pin and address; keep this fallback in sync if the
 * business moves.
 */
export const MAP_LOCATION: MapLocation = {
  latitude: 46.25610482817647,
  longitude: -63.15761984423365,
};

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

/** Accepts the Map block values and falls back to the shop pin when incomplete. */
export function resolveMapLocation(value?: {
  latitude?: unknown;
  longitude?: unknown;
} | null): MapLocation {
  return {
    latitude: validCoordinate(value?.latitude, -90, 90) ?? MAP_LOCATION.latitude,
    longitude: validCoordinate(value?.longitude, -180, 180) ?? MAP_LOCATION.longitude,
  };
}

/** Seed helper for the initial Map block value; runtime links come from the block. */
export function googleMapsUrl(location: MapLocation = MAP_LOCATION) {
  const { latitude, longitude } = location;
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}

export function googleMapsSearchUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`;
}

/** Seed helper for the initial Map block value; runtime links come from the block. */
export function appleMapsUrl(location: MapLocation = MAP_LOCATION) {
  const { latitude, longitude } = location;
  return `https://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=d`;
}
