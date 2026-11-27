'use client';

import { Cookie } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { isAnalyticsConfigured } from '@/lib/analytics';
import { OPEN_CONSENT_EVENT, readConsent, subscribeConsent, writeConsent } from '@/lib/consent';

const getConsentKey = () => readConsent() ?? 'none';
const getServerConsentKey = () => '';

export function ConsentBanner() {
  const consentKey = useSyncExternalStore(subscribeConsent, getConsentKey, getServerConsentKey);
  // The empty key is only used for the server render. Reading consent and the
  // hydration state together avoids flashing the banner for returning visitors.
  const hydrated = consentKey !== '';
  const consent = consentKey === 'granted' || consentKey === 'denied' ? consentKey : null;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const openBanner = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, openBanner);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, openBanner);
  }, []);

  const visible = isAnalyticsConfigured && hydrated && (open || consent === null);
  if (!visible) return null;

  const choose = (choice: 'granted' | 'denied') => {
    writeConsent(choice);
    setOpen(false);
  };

  return (
    <section
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[80] p-3 sm:px-6 sm:pb-6"
    >
      <div className="mx-auto w-full max-w-[960px] rounded-2xl border border-border bg-background/95 p-5 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-6">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="max-w-[64ch]">
            <p className="flex items-center gap-2 font-mono text-label font-semibold uppercase leading-5 tracking-[0.12em] text-primary-strong">
              <Cookie aria-hidden="true" className="size-4" />
              Your privacy
            </p>
            <h2 className="mt-2 font-heading text-[clamp(1.25rem,2.2vw,1.6rem)] font-medium leading-tight tracking-tight">
              May we measure how the site is used?
            </h2>
            <p className="mt-2 text-copy leading-relaxed text-muted-foreground">
              Google Analytics is optional. It only loads if you accept and never runs before you
              choose. You can change your mind any time from <strong>Cookie settings</strong> in the
              footer. Read our{' '}
              <Link
                className="font-medium text-primary-strong underline underline-offset-2 transition-colors hover:text-primary"
                href="/privacy"
              >
                privacy policy
              </Link>
              .
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 lg:justify-end">
            <Button onClick={() => choose('denied')} size="lg" variant="outline">
              Decline
            </Button>
            <Button onClick={() => choose('granted')} size="lg">
              Accept analytics
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
