import { unstable_cache } from 'next/cache';
import { getPayloadClient } from './client';
import type { NewsletterCategoryEntry } from './types';

async function queryNewsletterCategories(): Promise<NewsletterCategoryEntry[]> {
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

const getCachedNewsletterCategories = unstable_cache(
  queryNewsletterCategories,
  ['cms-newsletter-categories'],
  {
    tags: ['collection-newsletter-categories'],
    revalidate: 300,
  },
);

export function getCmsNewsletterCategories(): Promise<NewsletterCategoryEntry[]> {
  return getCachedNewsletterCategories();
}
