const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape HTML special characters in a value for safe attribute or text interpolation. */
export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character] || character);
}

/** Resolve a URL against `base`, allowing only http(s), mailto, and tel schemes. */
export function safeUrl(value: unknown, base: string): string {
  const raw = String(value || '');
  if (!raw.trim()) return base;
  if (/^(mailto:|tel:)/i.test(raw)) return raw;

  try {
    const url = new URL(raw, base);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : base;
  } catch {
    return base;
  }
}
