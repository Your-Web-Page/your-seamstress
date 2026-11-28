import { unstable_cache } from 'next/cache';
import { resolveMacrosInValue } from '@/lib/macros';
import { getPayloadClient } from './client';
import { getCmsMacros } from './macros';
import type { ThreadCategoryEntry } from './types';

async function queryThreadCategories(): Promise<ThreadCategoryEntry[]> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'newsletter-categories',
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

const getCachedThreadCategories = unstable_cache(
  queryThreadCategories,
  ['cms-thread-categories'],
  {
    tags: ['collection-newsletter-categories'],
    revalidate: false,
  },
);

export function getCmsThreadCategories(): Promise<ThreadCategoryEntry[]> {
  return getCachedThreadCategories();
}
