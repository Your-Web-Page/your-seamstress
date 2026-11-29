/** Module for Google Business Profile OAuth connect route (app/api/socials/google/connect/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import { getServerSideURL } from '@/lib/http/get-url';
import {
  buildGoogleAuthorizationUrl,
  createGoogleOAuthState,
  googleCallbackUrl,
  googleStateCookieName,
  googleStateCookiePath,
} from '@/lib/socials/google-oauth';

/** redirectToSocial. */
function redirectToSocial(baseUrl: string, params: Record<string, string>): NextResponse {
  const url = new URL('/admin/globals/social-integration', baseUrl);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  const response = NextResponse.redirect(url);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

/** GET. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const baseUrl = getServerSideURL() || request.nextUrl.origin;

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });

  if (!user) {
    const loginUrl = new URL('/admin/login', baseUrl);
    loginUrl.searchParams.set('redirect', '/admin/globals/social-integration');
    const response = NextResponse.redirect(loginUrl);
    response.headers.set('Cache-Control', 'no-store');
    return response;
  }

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
    return redirectToSocial(baseUrl, {
      googleError: 'Enable Google Profile and save the Social Integration settings before connecting.',
    });
  }

  if (!clientId || !clientSecret) {
    return redirectToSocial(baseUrl, {
      googleError:
        'Add your Google OAuth Client ID and Client Secret, then save before connecting.',
    });
  }

  const callbackUrl = googleCallbackUrl(baseUrl);
  const state = createGoogleOAuthState();
  const authorizationUrl = buildGoogleAuthorizationUrl({ clientId, callbackUrl, state });

  const response = NextResponse.redirect(authorizationUrl);
  response.cookies.set({
    name: googleStateCookieName(),
    value: state,
    httpOnly: true,
    maxAge: 60 * 10,
    path: googleStateCookiePath(),
    sameSite: 'lax',
    secure: callbackUrl.startsWith('https://'),
  });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
