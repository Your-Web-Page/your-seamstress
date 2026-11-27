'use client';

import { OPEN_CONSENT_EVENT } from '@/lib/consent';
import { footerLinkClassName } from './FooterLink';

export function ConsentSettingsButton({ className, enabled }: { className?: string; enabled: boolean }) {
  if (!enabled) return null;

  return (
    <button
      className={[footerLinkClassName, 'cursor-pointer text-left', className].filter(Boolean).join(' ')}
      data-consent-settings
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      type="button"
    >
      Cookie settings
    </button>
  );
}
