/** Module for LinkedIn verification route (app/api/socials/linkedin/refresh/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import { getServerSideURL } from '@/lib/http/get-url';
import { fetchLinkedInProfile } from '@/lib/socials/linkedin';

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
    slug: 'social',
    depth: 0,
    overrideAccess: true,
    showHiddenFields: true,
  });

  const linkedin = social.linkedin;
  const token = typeof linkedin?.accessToken === 'string' ? linkedin.accessToken.trim() : '';

  if (linkedin?.enabled !== true || !token) {
    return NextResponse.json({ error: 'LinkedIn is not connected.' }, { status: 400 });
  }

  try {
    const profile = await fetchLinkedInProfile(token);

    await payload.updateGlobal({
      slug: 'social',
      data: {
        linkedin: {
          ...linkedin,
          accountId: profile.id,
          accountName: profile.name,
        },
      },
      depth: 0,
      overrideAccess: true,
    });

    const response = NextResponse.json({
      account: { id: profile.id, name: profile.name },
    });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    payload.logger.error({ err: error, msg: 'LinkedIn verification failed.' });

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Could not verify the LinkedIn connection.',
      },
      { status: 502 },
    );
  }
}
