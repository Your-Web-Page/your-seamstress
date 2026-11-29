'use client';

/** Module for preview live preview (components/preview/PreviewLivePreview.tsx). */

import dynamic from 'next/dynamic';

const PayloadLivePreview = dynamic(
  () => import('@/components/preview/PayloadLivePreview').then((module) => module.PayloadLivePreview),
  { ssr: false },
);

/** Client-only wrapper that dynamically loads `PayloadLivePreview` for draft preview routes. */
export function PreviewLivePreview() {
  return <PayloadLivePreview />;
}
