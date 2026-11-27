export const CONSENT_STORAGE_KEY = 'ys-analytics-consent-v1';
export const CONSENT_EVENT = 'ys-consent-change';
export const OPEN_CONSENT_EVENT = 'ys-open-consent';

export type ConsentChoice = 'granted' | 'denied';

let memoryConsent: ConsentChoice | null = null;
let useMemoryFallback = false;

/** Analytics consent is opt-in and stored locally, never assumed. */
export function readConsent(): ConsentChoice | null {
  if (typeof window === 'undefined') return null;
  if (useMemoryFallback) return memoryConsent;

  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    // Storage can be blocked in private modes. Keep the choice in memory so the
    // banner still closes and analytics stays off for this visit.
    useMemoryFallback = true;
    return memoryConsent;
  }
}

export function subscribeConsent(onChange: () => void): () => void {
  window.addEventListener(CONSENT_EVENT, onChange);
  window.addEventListener('storage', onChange);

  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function writeConsent(choice: ConsentChoice): void {
  memoryConsent = choice;

  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    useMemoryFallback = false;
  } catch {
    // Storage can be unavailable in private modes; the live page honours the
    // in-memory choice and never grants analytics without it.
    useMemoryFallback = true;
  }

  window.dispatchEvent(new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: choice }));
}
