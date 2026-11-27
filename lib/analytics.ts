/** Accepts only a GA4 measurement ID; returns an empty string when unset or invalid. */
export function normalizeGaMeasurementId(value: unknown): string {
  if (typeof value !== 'string') return '';

  const raw = value.trim();
  return /^G-[A-Z0-9]{4,}$/i.test(raw) ? raw.toUpperCase() : '';
}
