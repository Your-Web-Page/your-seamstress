import { unstable_cache } from 'next/cache';
import { getPayloadClient } from './client';
import { toThread } from './mappers';
import type { ThreadEntry } from './types';

async function queryThreads(draft = false): Promise<ThreadEntry[]> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'newsletter',
    draft,
    depth: 2,
    where: draft ? undefined : { _status: { equals: 'published' } },
    // Newest first, strictly by publication date and creation time. The old
    // manual `sortOrder` field could lift an older post above a newer one.
    sort: ['-isoDate', '-createdAt'],
    limit: 100,
    overrideAccess: draft,
  });
  return result.docs.map(toThread);
}

const getCachedThreads = unstable_cache(queryThreads, ['cms-threads'], {
  tags: ['collection-newsletter'],
  revalidate: false,
});

export function getCmsThreads(draft = false): Promise<ThreadEntry[]> {
  return draft ? queryThreads(true) : getCachedThreads();
}

async function queryThreadBySlug(slug: string, draft = false): Promise<ThreadEntry | undefined> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'newsletter',
    draft,
    depth: 2,
    where: draft ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    overrideAccess: draft,
  });
  return result.docs[0] ? toThread(result.docs[0]) : undefined;
}

/** Module-scope wrapper: the slug argument is part of the cache key. */
const getCachedThreadBySlug = unstable_cache(
  async (slug: string) => queryThreadBySlug(slug),
  ['cms-thread-item'],
  { tags: ['collection-newsletter'], revalidate: false },
);

export function getCmsThreadBySlug(slug: string, draft = false): Promise<ThreadEntry | undefined> {
  return draft ? queryThreadBySlug(slug, true) : getCachedThreadBySlug(slug);
}
