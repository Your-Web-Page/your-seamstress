/** Module for Google Business Profile OAuth callback route (app/api/socials/google/callback/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import { getServerSideURL } from '@/lib/http/get-url';
import {
  exchangeGoogleCode,
  googleCallbackUrl,
  googleStateCookieName,
  googleStateCookiePath,
  listGoogleLocations,
} from '@/lib/socials/google-oauth';

const MAX_ERROR_LENGTH = 300;

/** redirectToSocial. */
function redirectToSocial(baseUrl: string, params: Record<string, string>): NextResponse {
  const url = new URL('/admin/globals/social-integration', baseUrl);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value.slice(0, MAX_ERROR_LENGTH));
  }
  const response = NextResponse.redirect(url);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

/** clearStateCookie. */
function clearStateCookie(response: NextResponse, secure: boolean): NextResponse {
  response.cookies.set({
    name: googleStateCookieName(),
    value: '',
    httpOnly: true,
    maxAge: 0,
    path: googleStateCookiePath(),
    sameSite: 'lax',
    secure,
  });
  return response;
}

/** GET. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const baseUrl = getServerSideURL() || request.nextUrl.origin;
  const secure = baseUrl.startsWith('https://');

  const state = request.nextUrl.searchParams.get('state');
  const expectedState = request.cookies.get(googleStateCookieName())?.value;
  const providerError =
    request.nextUrl.searchParams.get('error_description') ||
    request.nextUrl.searchParams.get('error');

  if (providerError) {
    return clearStateCookie(redirectToSocial(baseUrl, { googleError: providerError }), secure);
  }

  if (!state || !expectedState || state !== expectedState) {
    return clearStateCookie(
      redirectToSocial(baseUrl, {
        googleError:
          'The connection request expired or could not be verified. Try connecting again.',
      }),
      secure,
    );
  }

  const code = request.nextUrl.searchParams.get('code');
  if (!code) {
    return clearStateCookie(
      redirectToSocial(baseUrl, {
        googleError: 'Google did not return an authorization code. Try connecting again.',
      }),
      secure,
    );
  }

  try {
    const payload = await getPayload({ config });
    const social = await payload.findGlobal({
      slug: 'social-integration',
      depth: 0,
      overrideAccess: true,
      showHiddenFields: true,
    });

    const googleProfile = social.googleProfile;
    const clientId =
      typeof googleProfile?.clientId === 'string' ? googleProfile.clientId.trim() : '';
    const clientSecret =
      typeof googleProfile?.clientSecret === 'string'
        ? googleProfile.clientSecret.trim()
        : '';

    if (googleProfile?.enabled !== true || !clientId || !clientSecret) {
      throw new Error('Google Profile is no longer enabled with valid OAuth credentials.');
    }

    const { accessToken, refreshToken } = await exchangeGoogleCode({
      clientId,
      clientSecret,
      code,
      redirectUri: googleCallbackUrl(baseUrl),
    });

    const locations = await listGoogleLocations(accessToken);
    const selected = locations[0];

    await payload.updateGlobal({
      slug: 'social-integration',
      data: {
        googleProfile: {
          ...googleProfile,
          accessToken,
          accountId: selected?.id ?? '',
          accountName: selected?.name ?? '',
          availableAccounts: locations,
          refreshToken:
            refreshToken ||
            (typeof googleProfile?.refreshToken === 'string'
              ? googleProfile.refreshToken
              : ''),
        },
      },
      depth: 0,
      overrideAccess: true,
    });

    return clearStateCookie(
      redirectToSocial(baseUrl, { googleConnected: 'true' }),
      secure,
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'The Google connection could not be completed.';
    const payload = await getPayload({ config });
    payload.logger.error({ err: error, msg: 'Google OAuth callback failed.' });

    return clearStateCookie(redirectToSocial(baseUrl, { googleError: message }), secure);
  }
}
