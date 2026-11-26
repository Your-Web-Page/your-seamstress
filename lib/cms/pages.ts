import { unstable_cache } from 'next/cache';
import { getPayloadClient } from './client';

async function queryPage(slug: string, draft = false): Promise<any | null> {
  const payload = await getPayloadClient();
  const normalized = slug.replace(/^\/+|\/+$/g, '') || 'home';
  const result = await payload.find({
    collection: 'pages',
    draft,
    where: draft
      ? { slug: { equals: normalized } }
      : { and: [{ slug: { equals: normalized } }, { _status: { equals: 'published' } }] },
    limit: 1,
    overrideAccess: draft,
  });
  return result.docs[0] || null;
}

/** Module-scope wrapper: the normalized slug argument is part of the cache key. */
const getCachedPage = unstable_cache(
  async (slug: string) => queryPage(slug),
  ['cms-page'],
  { tags: ['collection-pages'], revalidate: false },
);

export function getCmsPage(slug: string, draft = false): Promise<any | null> {
  if (draft) return queryPage(slug, true);
  const normalized = slug.replace(/^\/+|\/+$/g, '') || 'home';
  return getCachedPage(normalized);
}
async function queryPages(): Promise<any[]> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'pages',
    draft: false,
    sort: 'slug',
    limit: 100,
    where: { _status: { equals: 'published' } },
    pagination: false,
    overrideAccess: false,
  });
  return result.docs;
}

export const getCmsPages = unstable_cache(queryPages, ['cms-pages'], {
  tags: ['collection-pages'],
  revalidate: false,
});
