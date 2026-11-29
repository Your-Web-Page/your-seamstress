'use client';

/** Module for scroll reset (components/layout/ScrollReset.tsx). */

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Resets the scroll position on client-side navigation. No animation. */
export function ScrollReset() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}
