'use client';

import { isAnalyticsConfigured } from '@/lib/analytics';
import { OPEN_CONSENT_EVENT } from '@/lib/consent';

export function ConsentSettingsButton({ className }: { className?: string }) {
  if (!isAnalyticsConfigured) return null;

  return (
    <button
      className={className}
      data-consent-settings
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      type="button"
    >
      Cookie settings
    </button>
  );
}
