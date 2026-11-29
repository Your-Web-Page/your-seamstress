/** Module for LinkedIn OAuth connect route (app/api/socials/linkedin/connect/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import { getServerSideURL } from '@/lib/http/get-url';
import {
  buildLinkedInAuthorizationUrl,
  createLinkedInOAuthState,
  linkedinCallbackUrl,
  linkedinStateCookieName,
  linkedinStateCookiePath,
} from '@/lib/socials/linkedin';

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

  const linkedin = social.linkedin;
  const clientId =
    typeof linkedin?.clientId === 'string' ? linkedin.clientId.trim() : '';
  const clientSecret =
    typeof linkedin?.clientSecret === 'string' ? linkedin.clientSecret.trim() : '';

  if (linkedin?.enabled !== true) {
    return redirectToSocial(baseUrl, {
      linkedinError: 'Enable LinkedIn and save the Social Integration settings before connecting.',
    });
  }

  if (!clientId || !clientSecret) {
    return redirectToSocial(baseUrl, {
      linkedinError: 'Add your LinkedIn Client ID and Client Secret, then save before connecting.',
    });
  }

  const callbackUrl = linkedinCallbackUrl(baseUrl);
  const state = createLinkedInOAuthState();
  const authorizationUrl = buildLinkedInAuthorizationUrl({ clientId, callbackUrl, state });

  const response = NextResponse.redirect(authorizationUrl);
  response.cookies.set({
    name: linkedinStateCookieName(),
    value: state,
    httpOnly: true,
    maxAge: 60 * 10,
    path: linkedinStateCookiePath(),
    sameSite: 'lax',
    secure: callbackUrl.startsWith('https://'),
  });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
