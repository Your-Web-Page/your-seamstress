'use client';

/** Module for LinkedIn connection panel (payload/components/admin/LinkedInConnection.tsx). */

import { OAuthConnectionPanel } from '@/payload/components/admin/OAuthConnectionPanel';

/** LinkedInConnection. */
export function LinkedInConnection() {
  return (
    <OAuthConnectionPanel
      accountHint="The LinkedIn company page used when publishing."
      callbackHint="Add this exact URL to your LinkedIn app's Authorized Redirect URLs."
      callbackPath="/api/socials/linkedin/callback"
      connectPath="/api/socials/linkedin/connect"
      disconnectPath="/api/socials/linkedin/disconnect"
      fieldPrefix="linkedin"
      label="LinkedIn"
      verifyPath="/api/socials/linkedin/refresh"
      withAccounts
    />
  );
}
