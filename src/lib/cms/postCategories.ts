/**
 * CMS query helpers for fetching and caching blog post categories.
 */

import { unstable_cache } from 'next/cache';
import { resolveMacrosInValue } from '@/lib/macros/macros';
import { getPayloadClient } from '@/lib/cms/client';
import { getCmsMacros } from '@/lib/cms/macros';
import type { PostCategoryEntry } from '@/lib/cms/types';

/** Query all post category documents from Payload and resolve inline macros. */
async function queryPostCategories(): Promise<PostCategoryEntry[]> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'post-categories',
    sort: 'sortOrder',
    limit: 100,
    pagination: false,
    overrideAccess: false,
  });
  const macros = await getCmsMacros();
  return resolveMacrosInValue(result.docs, macros).map((value) => {
    const doc = value as unknown as Record<string, unknown>;
    return {
      id: String(doc.id),
      title: String(doc.title),
      slug: String(doc.slug),
    };
  });
}

const getCachedPostCategories = unstable_cache(
  queryPostCategories,
  ['cms-post-categories'],
  {
    tags: ['collection-post-categories'],
    revalidate: false,
  },
);

/** Returns all post categories, sorted by `sortOrder`. Always served from cache; categories have no draft mode. */
export function getCmsPostCategories(): Promise<PostCategoryEntry[]> {
  return getCachedPostCategories();
}
