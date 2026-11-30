'use client';

/** Module for clear admin bar cache (payload/components/admin/ClearAdminBarCache.tsx). */

import { useEffect } from 'react';
import { forgetAnonymousAdminSession } from '@abdulmalik813/yourweb-core/lib/cache/admin-bar-cache';

/**
 * Rendered in the admin sidebar, which only exists for an authenticated user.
 * Loading any CMS page therefore clears the "signed out" cache written by the
 * public toolbar probe, so the toolbar comes back on the public site.
 */
export function ClearAdminBarCache(): null {
  useEffect(() => {
    forgetAnonymousAdminSession();
  }, []);

  return null;
}
