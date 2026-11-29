/**
 * CMS query helpers for fetching and caching FAQ groups and featured FAQ items.
 */

import { unstable_cache } from 'next/cache';
import { lexicalToPlainText, lexicalValue } from '@/lib/lexical/text';
import { resolveMacrosInValue } from '@/lib/macros/macros';
import { getPayloadClient } from '@/lib/cms/client';
import { getCmsMacros } from '@/lib/cms/macros';
import type { FaqGroup, FaqItem } from '@/lib/cms/types';

/** Query FAQ documents from Payload, resolve macros, and group them by title. */
async function queryFaqGroups(draft = false): Promise<FaqGroup[]> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'faqs',
    draft,
    sort: 'sortOrder',
    limit: 200,
    where: draft ? undefined : { _status: { equals: 'published' } },
    overrideAccess: draft,
  });
  const groups = new Map<string, FaqItem[]>();
  const macros = await getCmsMacros();

  for (const value of result.docs) {
    const doc = resolveMacrosInValue(value, macros) as unknown as Record<string, unknown>;
    const title = String(doc.groupTitle);
    const item: FaqItem = {
      id: String(doc.keyId || doc.id),
      docId: String(doc.id),
      question: String(doc.question),
      answer: lexicalToPlainText(doc.answer),
      answerContent: lexicalValue(doc.answer),
      featuredOnHome: Boolean(doc.featuredOnHome),
    };
    groups.set(title, [...(groups.get(title) || []), item]);
  }

  return Array.from(groups.entries()).map(([title, items]) => ({ title, items }));
}

const getCachedFaqGroups = unstable_cache(queryFaqGroups, ['cms-faq-groups'], {
  tags: ['collection-faqs'],
  revalidate: false,
});

/** Returns all published FAQ groups (or draft if `draft` is true), with macro values resolved. */
export function getCmsFaqGroups(draft = false): Promise<FaqGroup[]> {
  return draft ? queryFaqGroups(true) : getCachedFaqGroups();
}

/** Returns only the FAQ items marked `featuredOnHome`, suitable for the home page block. */
export async function getCmsFeaturedFaqs(draft = false): Promise<FaqItem[]> {
  return (await getCmsFaqGroups(draft))
    .flatMap((group) => group.items)
    .filter((item) => item.featuredOnHome);
}
