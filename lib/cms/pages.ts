import { unstable_cache } from 'next/cache';
import { resolveMacrosInValue } from '@/lib/macros';
import { getPayloadClient } from './client';
import { getCmsMacros } from './macros';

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
  const doc = result.docs[0];
  if (!doc) return null;
  return resolveMacrosInValue(doc, await getCmsMacros());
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
async function queryPages(draft = false): Promise<any[]> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'pages',
    draft,
    sort: 'slug',
    limit: 100,
    where: draft ? undefined : { _status: { equals: 'published' } },
    pagination: false,
    overrideAccess: draft,
  });
  return resolveMacrosInValue(result.docs, await getCmsMacros());
}

const getCachedPages = unstable_cache(queryPages, ['cms-pages'], {
  tags: ['collection-pages'],
  revalidate: false,
});

export function getCmsPages(draft = false): Promise<any[]> {
  return draft ? queryPages(true) : getCachedPages();
}
