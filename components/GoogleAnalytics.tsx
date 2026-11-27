'use client';

import Script from 'next/script';
import { useEffect, useSyncExternalStore } from 'react';
import { normalizeGaMeasurementId } from '@/lib/analytics';
import { readConsent, subscribeConsent } from '@/lib/consent';

type GAWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};

const getServerConsent = () => null;

export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  const consent = useSyncExternalStore(subscribeConsent, readConsent, getServerConsent);
  const gaId = normalizeGaMeasurementId(measurementId);

  useEffect(() => {
    if (!gaId) return;

    const granted = consent === 'granted';
    const gaWindow = window as unknown as GAWindow;
    gaWindow[`ga-disable-${gaId}`] = !granted;
    gaWindow.gtag?.('consent', 'update', {
      analytics_storage: granted ? 'granted' : 'denied',
    });
  }, [consent, gaId]);

  if (!gaId || consent !== 'granted') return null;

  return (
    <>
      <Script
        id="google-analytics-src"
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});gtag('consent','update',{analytics_storage:'granted'});gtag('js',new Date());gtag('config',${JSON.stringify(gaId)},{anonymize_ip:true});`}
      </Script>
    </>
  );
}
