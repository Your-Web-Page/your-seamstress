import { unstable_cache } from 'next/cache';
import { getPayloadClient } from './client';
import { toService } from './mappers';
import type { Service } from './types';

async function queryServices(draft = false): Promise<Service[]> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'services',
    draft,
    depth: 1,
    sort: 'sortOrder',
    limit: 100,
    where: draft ? undefined : { _status: { equals: 'published' } },
    overrideAccess: draft,
  });
  return result.docs.map(toService);
}

const getCachedServices = unstable_cache(queryServices, ['cms-services'], {
  tags: ['collection-services'],
  revalidate: false,
});

export function getCmsServices(draft = false): Promise<Service[]> {
  return draft ? queryServices(true) : getCachedServices();
}

async function queryServiceBySlug(slug: string, draft = false): Promise<Service | undefined> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'services',
    draft,
    depth: 1,
    where: draft
      ? { slug: { equals: slug } }
      : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    overrideAccess: draft,
  });
  return result.docs[0] ? toService(result.docs[0]) : undefined;
}

/** Module-scope wrapper: unstable_cache keys on the slug argument, so creating
 * a new cached function per call only fragments the cache. */
const getCachedServiceBySlug = unstable_cache(
  async (slug: string) => queryServiceBySlug(slug),
  ['cms-service'],
  { tags: ['collection-services'], revalidate: false },
);

export function getCmsServiceBySlug(slug: string, draft = false): Promise<Service | undefined> {
  return draft ? queryServiceBySlug(slug, true) : getCachedServiceBySlug(slug);
}
