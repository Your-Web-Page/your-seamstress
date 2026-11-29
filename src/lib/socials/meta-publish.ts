/** Module for meta publish (lib/socials/meta-publish.ts). */
import { META_GRAPH_VERSION } from '@/lib/socials/meta-oauth';

const GRAPH_BASE = `https://graph.facebook.com/${META_GRAPH_VERSION}`;
const META_PUBLISH_TIMEOUT_MS = 20_000;
const INSTAGRAM_CONTAINER_ATTEMPTS = 12;
const INSTAGRAM_CONTAINER_DELAY_MS = 1_500;

/** GraphErrorPayload type. */
type GraphErrorPayload = {
  error?: {
    message?: unknown;
  };
};

/** GraphResponse type. */
type GraphResponse = Record<string, unknown> & GraphErrorPayload;

/** graphError. */
function graphError(result: GraphResponse): string {
  const message = result.error?.message;
  return typeof message === 'string' && message
    ? message
    : 'Meta rejected the publishing request.';
}

/**
 * graphRequest.
 * @param path - The path parameter.
 * @param params - The params parameter.
 * @param method - The method parameter.
 */
async function graphRequest(
  path: string,
  params: Record<string, string>,
  method: 'GET' | 'POST',
): Promise<GraphResponse> {
  const url = new URL(`${GRAPH_BASE}/${path.replace(/^\/+/, '')}`);
  url.search = new URLSearchParams(params).toString();

  const response = await fetch(url, {
    cache: 'no-store',
    method,
    signal: AbortSignal.timeout(META_PUBLISH_TIMEOUT_MS),
  });
  const result = (await response.json().catch(() => ({}))) as GraphResponse;

  if (!response.ok || result.error) {
    throw new Error(graphError(result));
  }

  return result;
}

/** readId. */
function readId(result: GraphResponse): string {
  const id = typeof result.id === 'string' ? result.id : '';
  if (!id) throw new Error('Meta did not return a post ID.');
  return id;
}

/** Upload a photo with a caption directly to a connected Facebook Page via the Graph API. */
export async function publishFacebookPagePhoto({
  accessToken,
  bytes,
  caption,
  contentType,
  filename,
  pageId,
}: {
  accessToken: string;
  bytes: Uint8Array;
  caption: string;
  contentType: string;
  filename: string;
  pageId: string;
}): Promise<string> {
  const form = new FormData();
  form.set('access_token', accessToken);
  form.set('caption', caption);
  form.set('published', 'true');
  const imageBuffer = new Uint8Array(bytes).buffer;
  form.set('source', new Blob([imageBuffer], { type: contentType }), filename);

  const response = await fetch(`${GRAPH_BASE}/${pageId}/photos`, {
    cache: 'no-store',
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(META_PUBLISH_TIMEOUT_MS),
  });
  const result = (await response.json().catch(() => ({}))) as GraphResponse;

  if (!response.ok || result.error) {
    throw new Error(graphError(result));
  }

  const postId = typeof result.post_id === 'string' ? result.post_id : '';
  return postId || readId(result);
}

/** sleep. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** waitForInstagramContainer. */
async function waitForInstagramContainer({
  accessToken,
  containerId,
}: {
  accessToken: string;
  containerId: string;
}): Promise<void> {
  for (let attempt = 0; attempt < INSTAGRAM_CONTAINER_ATTEMPTS; attempt += 1) {
    const result = await graphRequest(
      containerId,
      {
        access_token: accessToken,
        fields: 'status_code,status',
      },
      'GET',
    );
    const status = typeof result.status_code === 'string' ? result.status_code : '';

    if (status === 'FINISHED' || status === 'PUBLISHED') return;
    if (status === 'ERROR' || status === 'EXPIRED') {
      const detail = typeof result.status === 'string' ? result.status : '';
      throw new Error(detail || `Instagram media processing ${status.toLowerCase()}.`);
    }

    await sleep(INSTAGRAM_CONTAINER_DELAY_MS);
  }

  throw new Error('Instagram is still processing the image. Try publishing again in a minute.');
}

/** Create an Instagram media container, wait for processing, and publish it to the feed. */
export async function publishInstagramImage({
  accessToken,
  caption,
  imageUrl,
  instagramUserId,
}: {
  accessToken: string;
  caption: string;
  imageUrl: string;
  instagramUserId: string;
}): Promise<string> {
  const container = await graphRequest(
    `${instagramUserId}/media`,
    {
      access_token: accessToken,
      caption,
      image_url: imageUrl,
    },
    'POST',
  );
  const containerId = readId(container);

  await waitForInstagramContainer({ accessToken, containerId });

  const published = await graphRequest(
    `${instagramUserId}/media_publish`,
    {
      access_token: accessToken,
      creation_id: containerId,
    },
    'POST',
  );

  return readId(published);
}
