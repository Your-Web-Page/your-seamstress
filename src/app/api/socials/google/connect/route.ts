/** Module for Google Business Profile OAuth connect route (app/api/socials/google/connect/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import {
  getSocialBaseUrl,
  setSocialStateCookie,
  socialLoginRedirect,
  socialSettingsRedirect,
} from '@yourweb/core/lib/socials/oauth-route';
import {
  buildGoogleAuthorizationUrl,
  createGoogleOAuthState,
  googleCallbackUrl,
  googleStateCookieName,
  googleStateCookiePath,
} from '@yourweb/core/lib/socials/google-oauth';

/** GET. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const baseUrl = getSocialBaseUrl(request);

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });

  if (!user) return socialLoginRedirect(baseUrl);

  const social = await payload.findGlobal({
    slug: 'social-integration',
    depth: 0,
    overrideAccess: true,
  });

  const googleProfile = social.googleProfile;
  const clientId =
    typeof googleProfile?.clientId === 'string' ? googleProfile.clientId.trim() : '';
  const clientSecret =
    typeof googleProfile?.clientSecret === 'string' ? googleProfile.clientSecret.trim() : '';

  if (googleProfile?.enabled !== true) {
    return socialSettingsRedirect(baseUrl, {
      googleError: 'Enable Google Profile and save the Social Integration settings before connecting.',
    });
  }

  if (!clientId || !clientSecret) {
    return socialSettingsRedirect(baseUrl, {
      googleError:
        'Add your Google OAuth Client ID and Client Secret, then save before connecting.',
    });
  }

  const callbackUrl = googleCallbackUrl(baseUrl);
  const state = createGoogleOAuthState();
  const authorizationUrl = buildGoogleAuthorizationUrl({ clientId, callbackUrl, state });

  return setSocialStateCookie(NextResponse.redirect(authorizationUrl), {
    name: googleStateCookieName(),
    path: googleStateCookiePath(),
    secure: callbackUrl.startsWith('https://'),
    value: state,
  });
}
