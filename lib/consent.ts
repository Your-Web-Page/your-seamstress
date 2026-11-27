export const CONSENT_COOKIE_NAME = 'ys-analytics-consent-v1';
export const CONSENT_MAX_AGE_DAYS = 365;
export const CONSENT_MAX_AGE_SECONDS = CONSENT_MAX_AGE_DAYS * 24 * 60 * 60;
export const CONSENT_EVENT = 'ys-consent-change';
export const OPEN_CONSENT_EVENT = 'ys-open-consent';

export type ConsentChoice = 'granted' | 'denied';

let memoryConsent: ConsentChoice | null = null;
let useMemoryFallback = false;

export function serializeConsentCookie(choice: ConsentChoice, secure = false): string {
  return `${CONSENT_COOKIE_NAME}=${choice}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure ? '; Secure' : ''}`;
}

export function parseConsentCookie(cookie: string): ConsentChoice | null {
  for (const part of cookie.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) continue;

    const name = part.slice(0, separator).trim();
    if (name !== CONSENT_COOKIE_NAME) continue;

    const value = part.slice(separator + 1).trim();
    return value === 'granted' || value === 'denied' ? value : null;
  }

  return null;
}

/** Analytics consent is opt-in and stored in a first-party cookie, never assumed. */
export function readConsent(): ConsentChoice | null {
  if (typeof window === 'undefined') return null;
  if (useMemoryFallback) return memoryConsent;

  try {
    return parseConsentCookie(window.document.cookie);
  } catch {
    // Cookies can be blocked; keep the current visit's choice in memory.
    useMemoryFallback = true;
    return memoryConsent;
  }
}

export function subscribeConsent(onChange: () => void): () => void {
  window.addEventListener(CONSENT_EVENT, onChange);
  // Cookies do not emit storage events, so refresh the choice when a tab regains focus.
  window.addEventListener('focus', onChange);

  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener('focus', onChange);
  };
}

export function writeConsent(choice: ConsentChoice): void {
  memoryConsent = choice;

  try {
    const secure = window.location.protocol === 'https:';
    window.document.cookie = serializeConsentCookie(choice, secure);
    useMemoryFallback = parseConsentCookie(window.document.cookie) !== choice;
  } catch {
    // Cookies can be unavailable in private modes; the live page honours the
    // in-memory choice and never grants analytics without it.
    useMemoryFallback = true;
  }

  window.dispatchEvent(new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: choice }));
}
