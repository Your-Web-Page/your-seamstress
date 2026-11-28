import config from '@payload-config';
import { getPayload } from 'payload';
import { handleSocialPublishRequest } from '@/lib/socials/publish-request';

export async function POST(request: Request): Promise<Response> {
  const payload = await getPayload({ config });

  return handleSocialPublishRequest({
    collection: 'newsletter',
    payload,
    request,
  });
}
