/** Trim and lowercase an email address, returning `''` for non-strings. */
export function normalizeEmailAddress(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}
