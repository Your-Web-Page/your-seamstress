import { unstable_cache } from 'next/cache';
import { getPayloadClient } from './client';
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
  return result.docs.map((value) => {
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
