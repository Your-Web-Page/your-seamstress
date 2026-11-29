/** Module for LinkedIn OAuth callback route (app/api/socials/linkedin/callback/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import { getServerSideURL } from '@/lib/http/get-url';
import {
  exchangeLinkedInCode,
  fetchLinkedInOrganizations,
  linkedinCallbackUrl,
  linkedinStateCookieName,
  linkedinStateCookiePath,
} from '@/lib/socials/linkedin';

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
    name: linkedinStateCookieName(),
    value: '',
    httpOnly: true,
    maxAge: 0,
    path: linkedinStateCookiePath(),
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
  const expectedState = request.cookies.get(linkedinStateCookieName())?.value;
  const providerError =
    request.nextUrl.searchParams.get('error_description') ||
    request.nextUrl.searchParams.get('error');

  if (providerError) {
    return clearStateCookie(redirectToSocial(baseUrl, { linkedinError: providerError }), secure);
  }

  if (!state || !expectedState || state !== expectedState) {
    return clearStateCookie(
      redirectToSocial(baseUrl, {
        linkedinError:
          'The connection request expired or could not be verified. Try connecting again.',
      }),
      secure,
    );
  }

  const code = request.nextUrl.searchParams.get('code');
  if (!code) {
    return clearStateCookie(
      redirectToSocial(baseUrl, {
        linkedinError: 'LinkedIn did not return an authorization code. Try connecting again.',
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

    const linkedin = social.linkedin;
    const clientId =
      typeof linkedin?.clientId === 'string' ? linkedin.clientId.trim() : '';
    const clientSecret =
      typeof linkedin?.clientSecret === 'string' ? linkedin.clientSecret.trim() : '';

    if (linkedin?.enabled !== true || !clientId || !clientSecret) {
      throw new Error('LinkedIn is no longer enabled with valid app credentials.');
    }

    const redirectUri = linkedinCallbackUrl(baseUrl);
    const { accessToken } = await exchangeLinkedInCode({
      clientId,
      clientSecret,
      code,
      redirectUri,
    });

    const organizations = await fetchLinkedInOrganizations(accessToken);
    const selected = organizations[0];

    if (!selected) {
      throw new Error(
        'No LinkedIn company pages you administer were found. Make sure the LinkedIn app has the r_organization_admin and w_organization_social products approved.',
      );
    }

    await payload.updateGlobal({
      slug: 'social-integration',
      data: {
        linkedin: {
          ...linkedin,
          accessToken,
          accountId: selected.id,
          accountName: selected.name,
          availableAccounts: organizations,
        },
      },
      depth: 0,
      overrideAccess: true,
    });

    return clearStateCookie(
      redirectToSocial(baseUrl, { linkedinConnected: 'true' }),
      secure,
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'The LinkedIn connection could not be completed.';
    const payload = await getPayload({ config });
    payload.logger.error({ err: error, msg: 'LinkedIn OAuth callback failed.' });

    return clearStateCookie(redirectToSocial(baseUrl, { linkedinError: message }), secure);
  }
}
