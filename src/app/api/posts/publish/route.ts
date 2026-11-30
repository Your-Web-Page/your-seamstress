/** Module for route (app/api/posts/publish/route.ts). */
import config from '@payload-config';
import { getPayload } from 'payload';
import { handleSocialPublishRequest } from '@yourweb/core/lib/socials/publish-request';

/** POST. */
export async function POST(request: Request): Promise<Response> {
  const payload = await getPayload({ config });

  return handleSocialPublishRequest({
    collection: 'posts',
    payload,
    request,
  });
}
