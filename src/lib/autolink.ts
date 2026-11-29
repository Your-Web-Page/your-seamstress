export type AutoLinkSegment = {
  type: 'text' | 'email' | 'phone';
  value: string;
  href?: string;
};

/**
 * One pass so an email is never re-read as a phone number. The phone branch
 * requires separators (or a country code) so years, prices and order numbers
 * such as 2026 or 1234567890 are left alone.
 */
const AUTO_LINK_PATTERN = new RegExp(
  [
    /([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/.source,
    /((?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}(?!\d))/.source,
  ].join('|'),
  'gi',
);

/** `(902) 315-3691`, `+1 902-315-3691` and `902.315.3691` all become tel:+19023153691. */
export function telHref(value: string): string {
  const digits = value.replace(/\D/g, '');
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  return national.length === 10 ? `tel:+1${national}` : `tel:${digits}`;
}

/** Split plain text into text, email (`mailto:`), and phone (`tel:`) segments. */
export function autoLinkSegments(text: string): AutoLinkSegment[] {
  if (!text) return [];

  const segments: AutoLinkSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(AUTO_LINK_PATTERN)) {
    const value = match[0];
    const index = match.index ?? 0;

    if (index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, index) });
    }

    if (match[1]) {
      const email = value.toLowerCase();
      segments.push({ type: 'email', value: email, href: `mailto:${email}` });
    } else {
      segments.push({ type: 'phone', value, href: telHref(value) });
    }

    lastIndex = index + value.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments.length ? segments : [{ type: 'text', value: text }];
}

/** Return true when `text` contains at least one auto-linkable email or phone number. */
export function hasAutoLink(text: string): boolean {
  return autoLinkSegments(text).some((segment) => Boolean(segment.href));
}
