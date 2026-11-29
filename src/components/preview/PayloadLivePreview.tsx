'use client';

/** Module for payload live preview (components/preview/PayloadLivePreview.tsx). */

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react';
import { useRouter } from 'next/navigation';
import { useSyncExternalStore } from 'react';

const subscribeToOrigin = () => () => {};
const getBrowserOrigin = () => window.location.origin;
const getServerOrigin = () => '';

/** Subscribes to Payload live-preview postMessage events and triggers `router.refresh()` on save. */
export function PayloadLivePreview({ serverURL }: { serverURL?: string }) {
  const router = useRouter();
  const browserOrigin = useSyncExternalStore(subscribeToOrigin, getBrowserOrigin, getServerOrigin);
  const url = serverURL || browserOrigin;

  if (!url) return null;

  return <RefreshRouteOnSave serverURL={url} refresh={router.refresh} depth={2} />;
}
