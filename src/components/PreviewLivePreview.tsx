'use client';

import dynamic from 'next/dynamic';

const PayloadLivePreview = dynamic(
  () => import('./PayloadLivePreview').then((module) => module.PayloadLivePreview),
  { ssr: false },
);

/** Client-only wrapper that dynamically loads `PayloadLivePreview` for draft preview routes. */
export function PreviewLivePreview() {
  return <PayloadLivePreview />;
}
