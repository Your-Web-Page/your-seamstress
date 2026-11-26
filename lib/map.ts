/**
 * The workroom pin for 44 Beach Grove Road Unit 3, Charlottetown.
 * Keep this in sync with COMPANY.mapAddress if the business moves.
 */
export const MAP_LOCATION = {
  latitude: 46.2562379,
  longitude: -63.1579058,
} as const;

/** Free OpenFreeMap styles; no API key, account or watermark. */
export const MAP_STYLE_URLS = {
  light: 'https://tiles.openfreemap.org/styles/positron',
  dark: 'https://tiles.openfreemap.org/styles/dark',
} as const;

export function googleMapsUrl() {
  const { latitude, longitude } = MAP_LOCATION;
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}

export function appleMapsUrl() {
  const { latitude, longitude } = MAP_LOCATION;
  return `https://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=d`;
}
