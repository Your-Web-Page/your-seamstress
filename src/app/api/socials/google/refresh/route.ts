/** Module for Google Business Profile verification route (app/api/socials/google/refresh/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import { getServerSideURL } from '@/lib/http/get-url';
import { listGoogleLocations } from '@/lib/socials/google-oauth';
import { refreshGoogleAccessToken } from '@/lib/socials/google-profile';

/** POST. */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const baseUrl = getServerSideURL() || request.nextUrl.origin;
  const origin = request.headers.get('origin');
  const allowedOrigins = new Set([baseUrl, request.nextUrl.origin]);

  if (origin && !allowedOrigins.has(origin)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });

  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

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
    typeof googleProfile?.clientSecret === 'string' ? googleProfile.clientSecret.trim() : '';
  const storedToken =
    typeof googleProfile?.accessToken === 'string' ? googleProfile.accessToken.trim() : '';
  const refreshToken =
    typeof googleProfile?.refreshToken === 'string' ? googleProfile.refreshToken.trim() : '';

  if (googleProfile?.enabled !== true || (!storedToken && !refreshToken)) {
    return NextResponse.json(
      { error: 'Google Business Profile is not connected.' },
      { status: 400 },
    );
  }

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: 'Add the Google OAuth Client ID and Client Secret, then save.' },
      { status: 400 },
    );
  }

  try {
    let accessToken = storedToken;

    async function readLocations(token: string) {
      return listGoogleLocations(token);
    }

    let locations;
    try {
      if (!accessToken) throw new Error('no stored access token');
      locations = await readLocations(accessToken);
    } catch {
      if (!refreshToken) throw new Error('Google access expired and no refresh token is stored.');
      accessToken = await refreshGoogleAccessToken({ clientId, clientSecret, refreshToken });
      locations = await readLocations(accessToken);
    }

    const selected =
      locations.find((location) => location.id === googleProfile?.accountId) ?? locations[0];

    await payload.updateGlobal({
      slug: 'social-integration',
      data: {
        googleProfile: {
          ...googleProfile,
          accessToken,
          accountId: selected?.id ?? '',
          accountName: selected?.name ?? '',
          availableAccounts: locations,
        },
      },
      depth: 0,
      overrideAccess: true,
    });

    const response = NextResponse.json({
      accessToken,
      account: selected ?? null,
      accounts: locations,
    });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Google Business Profile verification failed.' });

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Could not verify the Google Business Profile connection.',
      },
      { status: 502 },
    );
  }
}
