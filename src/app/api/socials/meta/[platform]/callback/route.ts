/** Module for route (app/api/socials/meta/[platform]/callback/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import { getServerSideURL } from '@/lib/http/get-url';
import {
  completeMetaOAuth,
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

const MAX_ERROR_LENGTH = 300;

/**
 * redirectToSocial.
 * @param baseUrl - The base url parameter.
 * @param params - The params parameter.
 */
function redirectToSocial(baseUrl: string, params: Record<string, string>): NextResponse {
  const url = new URL('/admin/globals/social-integration', baseUrl);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value.slice(0, MAX_ERROR_LENGTH));
  }

  const response = NextResponse.redirect(url);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

/**
 * clearStateCookie.
 * @param response - The response parameter.
 * @param platform - The platform parameter.
 * @param secure - The secure parameter.
 */
function clearStateCookie(
  response: NextResponse,
  platform: 'facebook' | 'instagram',
  secure: boolean,
): NextResponse {
  response.cookies.set({
    name: metaStateCookieName(platform),
    value: '',
    httpOnly: true,
    maxAge: 0,
    path: metaStateCookiePath(platform),
    sameSite: 'lax',
    secure,
  });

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

  const secure = baseUrl.startsWith('https://');
  const state = request.nextUrl.searchParams.get('state');
  const expectedState = request.cookies.get(metaStateCookieName(platform))?.value;
  const providerError =
    request.nextUrl.searchParams.get('error_description') ||
    request.nextUrl.searchParams.get('error_message') ||
    request.nextUrl.searchParams.get('error');

  if (providerError) {
    return clearStateCookie(
      redirectToSocial(baseUrl, { metaError: providerError }),
      platform,
      secure,
    );
  }

  if (!state || !expectedState || state !== expectedState) {
    return clearStateCookie(
      redirectToSocial(baseUrl, {
        metaError: 'The connection request expired or could not be verified. Try connecting again.',
      }),
      platform,
      secure,
    );
  }

  const code = request.nextUrl.searchParams.get('code');
  if (!code) {
    return clearStateCookie(
      redirectToSocial(baseUrl, {
        metaError: 'Meta did not return an authorization code. Try connecting again.',
      }),
      platform,
      secure,
    );
  }

  const label = META_PLATFORM_LABEL[platform];

  try {
    const payload = await getPayload({ config });
    const social = await payload.findGlobal({
      slug: 'social-integration',
      depth: 0,
      overrideAccess: true,
      showHiddenFields: true,
    });
    const meta = social.meta;
    const appId = typeof meta?.appId === 'string' ? meta.appId.trim() : '';
    const appSecret = typeof meta?.appSecret === 'string' ? meta.appSecret.trim() : '';

    if (meta?.enabled !== true || !appId || !appSecret) {
      throw new Error('Meta is no longer enabled with valid app credentials.');
    }

    const channel = meta[platform];
    if (channel?.enabled !== true) {
      throw new Error(`Enable ${label} and save the Social Integration settings before connecting.`);
    }

    const redirectUri = metaCallbackUrl(baseUrl, platform);
    const connection = await completeMetaOAuth({
      appId,
      appSecret,
      code,
      platform,
      preferredAccountId:
        typeof channel.accountId === 'string' ? channel.accountId : undefined,
      redirectUri,
    });

    await payload.updateGlobal({
      slug: 'social-integration',
      data: {
        meta: {
          ...meta,
          [platform]: {
            ...channel,
            accessToken: connection.accessToken,
            accountId: connection.accountId,
            accountName: connection.accountName,
            availableAccounts: connection.accounts,
          },
        },
      },
      depth: 0,
      overrideAccess: true,
    });

    return clearStateCookie(
      redirectToSocial(baseUrl, { metaConnected: platform }),
      platform,
      secure,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The connection could not be completed.';
    const payload = await getPayload({ config });
    payload.logger.error({
      err: error,
      msg: `${label} OAuth callback failed.`,
    });

    return clearStateCookie(
      redirectToSocial(baseUrl, { metaError: message }),
      platform,
      secure,
    );
  }
}
