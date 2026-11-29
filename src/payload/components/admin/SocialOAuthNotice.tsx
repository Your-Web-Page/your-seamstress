'use client';

/** Module for social oauth notice (payload/components/admin/SocialOAuthNotice.tsx). */

import { Banner } from '@payloadcms/ui';
import { useEffect, useState } from 'react';

const LABELS: Record<string, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
};

/** Notice type. */
type Notice = {
  message: string;
  type: 'danger' | 'success';
};

/** SocialOAuthNotice. */
export function SocialOAuthNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const connected = url.searchParams.get('metaConnected');
    const error = url.searchParams.get('metaError');
    const nextNotice: Notice | null = connected
      ? {
          message: `${LABELS[connected] ?? 'Channel'} connected.`,
          type: 'success',
        }
      : error
        ? { message: error, type: 'danger' }
        : null;

    if (!nextNotice) return;

    url.searchParams.delete('metaConnected');
    url.searchParams.delete('metaError');
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);

    // The message comes from an external OAuth redirect. Set it after the
    // effect has finished so the URL cleanup does not trigger a render cascade.
    const timer = window.setTimeout(() => setNotice(nextNotice), 0);

    return () => window.clearTimeout(timer);
  }, []);

  if (!notice) return null;

  return (
    <div style={{ marginBottom: '20px' }}>
      <Banner type={notice.type}>{notice.message}</Banner>
    </div>
  );
}
