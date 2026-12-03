import { useSyncExternalStore } from 'react';

/**
 * Per-tab selection mode for the draft preview.
 *
 * Click-to-edit is useful while working on a page and in the way while
 * reviewing one. The admin bar's "View only" switch is a viewing convenience,
 * not a site setting: it must not change what other editors see, and it should
 * survive a reload while the tab stays open.
 */

/** Event fired after the tab's selection preference changes. */
export const PREVIEW_SELECTION_EVENT = 'yourweb:preview-selection';

const STORAGE_KEY = 'yourweb:preview-selection';

// The live value for this tab. Storage is only persistence: a blocked or
// failing storage area must not freeze the switch on its previous state.
let current: boolean | null = null;

/** A stored `off` is the only value that starts a tab in view-only mode. */
export function previewSelectionFromStored(value: string | null): boolean {
  return value !== 'off';
}

/** Read the current tab's selection preference; default to selecting. */
export function readPreviewSelection(): boolean {
  if (typeof window === 'undefined') return true;
  if (current !== null) return current;
  try {
    current = previewSelectionFromStored(window.sessionStorage.getItem(STORAGE_KEY));
  } catch {
    // Storage can be blocked; the preview still opens with selection on.
    current = true;
  }
  return current;
}

/** Store the preference for this tab and tell the preview runtime. */
export function writePreviewSelection(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  // Update the live value first: the switch must work even when the browser
  // refuses to persist the preference.
  current = enabled;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // The switch still works for this page; only the reload persistence is lost.
  }
  window.dispatchEvent(
    new CustomEvent<{ enabled: boolean }>(PREVIEW_SELECTION_EVENT, {
      detail: { enabled },
    }),
  );
}

/** Listen for selection changes in this tab. Returns an unsubscribe function. */
export function subscribePreviewSelection(listener: (enabled: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handle = (event: Event) => {
    const detail = (event as CustomEvent<{ enabled?: unknown }>).detail;
    if (typeof detail?.enabled === 'boolean') listener(detail.enabled);
  };
  window.addEventListener(PREVIEW_SELECTION_EVENT, handle);
  return () => window.removeEventListener(PREVIEW_SELECTION_EVENT, handle);
}

/**
 * The tab's selection preference. The server snapshot is always selecting, so
 * the server and hydration renders agree; the client re-reads the stored value
 * immediately after mounting.
 */
export function usePreviewSelection(): boolean {
  return useSyncExternalStore(subscribePreviewSelection, readPreviewSelection, () => true);
}
