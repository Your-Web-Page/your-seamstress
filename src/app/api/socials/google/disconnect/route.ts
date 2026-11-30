/** Module for Google Business Profile disconnect route (app/api/socials/google/disconnect/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import {
  getSocialBaseUrl,
  socialRequestOriginAllowed,
} from '@yourweb/core/lib/socials/oauth-route';

/** POST. */
export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!socialRequestOriginAllowed(request, getSocialBaseUrl(request))) {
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

  await payload.updateGlobal({
    slug: 'social-integration',
    data: {
      googleProfile: {
        ...social.googleProfile,
        accessToken: '',
        accountId: '',
        accountName: '',
        availableAccounts: [],
        refreshToken: '',
      },
    },
    depth: 0,
    overrideAccess: true,
  });

  return NextResponse.json({ ok: true });
}
