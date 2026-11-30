/** Module for route (app/api/socials/status/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';
import { buildSocialStatus } from '@yourweb/core/lib/socials/status';

/** GET. */
export async function GET(request: NextRequest): Promise<NextResponse> {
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

  const response = NextResponse.json(
    buildSocialStatus(social, Boolean(process.env.SMTP_HOST)),
  );
  response.headers.set('Cache-Control', 'no-store');

  return response;
}
