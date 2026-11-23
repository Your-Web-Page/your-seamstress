import { unstable_cache } from 'next/cache';
import { getPayloadClient } from './client';
import { toNewsletter } from './mappers';
import type { NewsletterEntry } from './types';

async function queryNewsletters(draft = false): Promise<NewsletterEntry[]> {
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
  return result.docs.map(toNewsletter);
}

const getCachedNewsletters = unstable_cache(queryNewsletters, ['cms-newsletter'], {
  tags: ['collection-newsletter'],
  revalidate: 300,
});

export function getCmsNewsletters(draft = false): Promise<NewsletterEntry[]> {
  return draft ? queryNewsletters(true) : getCachedNewsletters();
}

async function queryNewsletterBySlug(slug: string, draft = false): Promise<NewsletterEntry | undefined> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'newsletter',
    draft,
    depth: 2,
    where: draft ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    overrideAccess: draft,
  });
  return result.docs[0] ? toNewsletter(result.docs[0]) : undefined;
}

/** Module-scope wrapper: the slug argument is part of the cache key. */
const getCachedNewsletterBySlug = unstable_cache(
  async (slug: string) => queryNewsletterBySlug(slug),
  ['cms-newsletter-item'],
  { tags: ['collection-newsletter'], revalidate: 300 },
);

export function getCmsNewsletterBySlug(slug: string, draft = false): Promise<NewsletterEntry | undefined> {
  return draft ? queryNewsletterBySlug(slug, true) : getCachedNewsletterBySlug(slug);
}
