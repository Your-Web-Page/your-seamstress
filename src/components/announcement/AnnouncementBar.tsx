'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { useCallback, useState, useSyncExternalStore } from 'react';

type AnnouncementTone = 'info' | 'success' | 'warning';

interface AnnouncementBarProps {
  message: string;
  href?: string;
  linkLabel?: string;
  newTab?: boolean;
  tone?: AnnouncementTone | string | null;
  dismissible: boolean;
  /** Changes when the message or schedule changes, so a new notice shows again. */
  dismissKey: string;
}

const toneClasses: Record<AnnouncementTone, string> = {
  info: 'bg-[var(--band-deep)] text-foreground',
  success: 'bg-[var(--band-thread)] text-foreground',
  warning: 'bg-[var(--band-rose)] text-foreground',
};

function toneClass(tone: AnnouncementBarProps['tone']): string {
  return toneClasses[(tone as AnnouncementTone) || 'info'] ?? toneClasses.info;
}

const DISMISS_EVENT = 'announcement:dismiss';

function dismissedKey(key: string): string {
  return `announcement:${key}`;
}

/** Read a dismissal without throwing when storage is disabled. */
function isDismissed(key: string): boolean {
  try {
    return window.localStorage.getItem(dismissedKey(key)) === '1';
  } catch {
    return false;
  }
}

/** Subscribe to dismissals from this tab and from other tabs. */
function subscribeToDismiss(key: string, onChange: () => void): () => void {
  function onStorage(event: StorageEvent) {
    if (event.key === dismissedKey(key)) onChange();
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener(DISMISS_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(DISMISS_EVENT, onChange);
  };
}

/** A dismissible, site-wide notice. The server decides whether it is active. */
export function AnnouncementBar({
  dismissible,
  dismissKey,
  href,
  linkLabel,
  message,
  newTab = false,
  tone,
}: AnnouncementBarProps) {
  const [dismissedNow, setDismissedNow] = useState(false);
  const subscribe = useCallback(
    (onChange: () => void) => subscribeToDismiss(dismissKey, onChange),
    [dismissKey],
  );
  const getSnapshot = useCallback(() => isDismissed(dismissKey), [dismissKey]);
  const dismissedBefore = useSyncExternalStore(subscribe, getSnapshot, () => false);

  if (!dismissible || dismissedNow || dismissedBefore) return null;

  function dismiss() {
    try {
      window.localStorage.setItem(dismissedKey(dismissKey), '1');
    } catch {
      // Private browsing can disable storage; the notice still closes for
      // this page view through state.
    }
    setDismissedNow(true);
    window.dispatchEvent(new Event(DISMISS_EVENT));
  }

  return (
    <div
      aria-label="Announcement"
      className={`relative z-20 border-b border-border/70 ${toneClass(tone)}`}
      role="region"
    >
      <div className="mx-auto flex w-full max-w-[1360px] items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-11">
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center sm:justify-start sm:text-left">
          <p className="m-0 whitespace-pre-line text-copy font-medium leading-snug text-balance [overflow-wrap:anywhere]">
            {message}
          </p>
          {href ? (
            <Link
              className="shrink-0 font-mono text-label font-bold uppercase tracking-[0.08em] text-primary-strong underline decoration-primary-strong/40 underline-offset-4 transition-colors hover:decoration-primary-strong focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
              href={href}
              rel={newTab ? 'noopener noreferrer' : undefined}
              target={newTab ? '_blank' : undefined}
            >
              {linkLabel || 'Learn more'}
            </Link>
          ) : null}
        </div>
        {dismissible ? (
          <button
            aria-label="Dismiss announcement"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-border/60 bg-background/35 text-foreground transition-colors hover:bg-background/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            onClick={dismiss}
            type="button"
          >
            <X aria-hidden="true" className="size-4" strokeWidth={2.25} />
          </button>
        ) : null}
      </div>
    </div>
  );
}