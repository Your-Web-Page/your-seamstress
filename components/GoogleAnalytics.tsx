'use client';

import Script from 'next/script';
import { useEffect, useSyncExternalStore } from 'react';
import { GA_MEASUREMENT_ID } from '@/lib/analytics';
import { readConsent, subscribeConsent } from '@/lib/consent';

type GAWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};

const getServerConsent = () => null;

export function GoogleAnalytics() {
  const consent = useSyncExternalStore(subscribeConsent, readConsent, getServerConsent);

  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;

    const granted = consent === 'granted';
    const gaWindow = window as unknown as GAWindow;
    gaWindow[`ga-disable-${GA_MEASUREMENT_ID}`] = !granted;
    gaWindow.gtag?.('consent', 'update', {
      analytics_storage: granted ? 'granted' : 'denied',
    });
  }, [consent]);

  if (!GA_MEASUREMENT_ID || consent !== 'granted') return null;

  return (
    <>
      <Script
        id="google-analytics-src"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});gtag('consent','update',{analytics_storage:'granted'});gtag('js',new Date());gtag('config',${JSON.stringify(GA_MEASUREMENT_ID)},{anonymize_ip:true});`}
      </Script>
    </>
  );
}
