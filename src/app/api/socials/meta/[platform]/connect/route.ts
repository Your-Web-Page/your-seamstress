/** Module for route (app/api/socials/meta/[platform]/connect/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import { getServerSideURL } from '@/lib/http/get-url';
import {
  buildMetaAuthorizationUrl,
  createMetaOAuthState,
  isMetaPlatform,
  metaCallbackUrl,
  metaStateCookieName,
  metaStateCookiePath,
  META_PLATFORM_LABEL,
} from '@/lib/socials/meta-oauth';

/** RouteContext type. */
type RouteContext = {
  params: Promise<{ platform: string }>;
};

/**
 * redirectToSocial.
 * @param baseUrl - The base url parameter.
 * @param params - The params parameter.
 */
function redirectToSocial(baseUrl: string, params: Record<string, string>): NextResponse {
  const url = new URL('/admin/globals/social-integration', baseUrl);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = NextResponse.redirect(url);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

/**
 * GET.
 * @param request - The request parameter.
 * @param props - The props parameter.
 */
export async function GET(
  request: NextRequest,
  { params }: RouteContext,
): Promise<NextResponse> {
  const { platform } = await params;
  const baseUrl = getServerSideURL() || request.nextUrl.origin;

  if (!isMetaPlatform(platform)) {
    return NextResponse.json({ error: 'Unsupported social platform.' }, { status: 404 });
  }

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
  const meta = social.meta;
  const appId = typeof meta?.appId === 'string' ? meta.appId.trim() : '';
  const appSecret = typeof meta?.appSecret === 'string' ? meta.appSecret.trim() : '';
  const label = META_PLATFORM_LABEL[platform];

  if (meta?.enabled !== true) {
    return redirectToSocial(baseUrl, {
      metaError: 'Enable Meta and save the Social Integration settings before connecting a channel.',
    });
  }

  if (!appId || !appSecret) {
    return redirectToSocial(baseUrl, {
      metaError: `Add the Meta app ID and app secret, then save before connecting ${label}.`,
    });
  }

  if (meta[platform]?.enabled !== true) {
    return redirectToSocial(baseUrl, {
      metaError: `Enable ${label} and save the Social Integration settings before connecting.`,
    });
  }

  const callbackUrl = metaCallbackUrl(baseUrl, platform);
  const state = createMetaOAuthState();
  const authorizationUrl = buildMetaAuthorizationUrl({
    appId,
    callbackUrl,
    platform,
    state,
  });

  const response = NextResponse.redirect(authorizationUrl);
  response.cookies.set({
    name: metaStateCookieName(platform),
    value: state,
    httpOnly: true,
    maxAge: 60 * 10,
    path: metaStateCookiePath(platform),
    sameSite: 'lax',
    secure: callbackUrl.startsWith('https://'),
  });
  response.headers.set('Cache-Control', 'no-store');

  return response;
}
