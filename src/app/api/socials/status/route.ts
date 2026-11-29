/** Module for route (app/api/socials/status/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { type NextRequest, NextResponse } from 'next/server';

/** ChannelStatus type. */
type ChannelStatus = {
  accountName: string;
  connected: boolean;
  enabled: boolean;
};

/** channelStatus. */
function channelStatus(channel: {
  accessToken?: string | null;
  accountId?: string | null;
  accountName?: string | null;
  enabled?: boolean | null;
} | null | undefined): ChannelStatus {
  const enabled = channel?.enabled === true;

  return {
    accountName:
      typeof channel?.accountName === 'string' ? channel.accountName : '',
    connected: Boolean(enabled && channel?.accessToken && channel?.accountId),
    enabled,
  };
}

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
  const meta = social.meta;
  const googleProfile = social.googleProfile;
  const linkedin = social.linkedin;

  const response = NextResponse.json({
    email: {
      configured: Boolean(process.env.SMTP_HOST),
    },
    facebook: channelStatus(meta?.facebook),
    instagram: channelStatus(meta?.instagram),
    linkedin: channelStatus(linkedin),
    googleProfile: channelStatus({
      accessToken: googleProfile?.accessToken || googleProfile?.refreshToken,
      accountId: googleProfile?.accountId,
      accountName: googleProfile?.accountName,
      enabled: googleProfile?.enabled,
    }),
  });
  response.headers.set('Cache-Control', 'no-store');

  return response;
}
