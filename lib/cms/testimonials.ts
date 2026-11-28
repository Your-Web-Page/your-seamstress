import { unstable_cache } from 'next/cache';
import { lexicalToPlainText } from '@/lib/lexical/text';
import { resolveMacrosInValue } from '@/lib/macros';
import { getPayloadClient } from './client';
import { getCmsMacros } from './macros';
import type { Testimonial, TestimonialSource } from './types';

const LEGACY_SOURCE_ORDER: Record<string, number> = {
  Google: 1,
  Facebook: 2,
  Instagram: 3,
  Yelp: 4,
};

/** Read the populated source relationship, falling back to the old free-text
 * label so existing testimonials keep their source tab until they are edited. */
function testimonialSource(value: unknown, legacyValue: unknown): TestimonialSource | null {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const source = value as Record<string, unknown>;
    const name = typeof source.name === 'string' ? source.name.trim() : '';
    if (name) {
      return {
        id: String(source.id ?? name),
        name,
        sortOrder:
          typeof source.sortOrder === 'number' && Number.isFinite(source.sortOrder)
            ? source.sortOrder
            : 100,
      };
    }
  }

  const legacyName = String(legacyValue ?? '')
    .replace(/\s+review$/i, '')
    .trim();
  if (!legacyName) return null;
  return {
    id: `legacy-${legacyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name: legacyName,
    sortOrder: LEGACY_SOURCE_ORDER[legacyName] ?? 100,
  };
}

async function queryApprovedTestimonials(draft = false): Promise<Testimonial[]> {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: 'testimonials',
    draft,
    where: draft
      ? { approved: { equals: true } }
      : {
          and: [
            { approved: { equals: true } },
            { _status: { equals: 'published' } },
          ],
        },
    // Newest first, so a newly approved quote appears on /testimonials and in
    // the home page block (which shows only its first few).
    sort: '-createdAt',
    limit: 50,
    depth: 1,
    overrideAccess: draft,
  });
  const macros = await getCmsMacros();
  return resolveMacrosInValue(result.docs, macros).map((value) => {
    const doc = value as unknown as Record<string, unknown>;
    return {
      id: String(doc.keyId || doc.id),
      docId: String(doc.id),
      quote: lexicalToPlainText(doc.quote),
      authorName: String(doc.authorName),
      source: testimonialSource(doc.source, doc.roleAndCompany),
      location: String(doc.location),
      approved: Boolean(doc.approved),
    };
  });
}

const getCachedApprovedTestimonials = unstable_cache(queryApprovedTestimonials, ['cms-testimonials'], {
  tags: ['collection-testimonials'],
  revalidate: false,
});

export function getCmsApprovedTestimonials(draft = false): Promise<Testimonial[]> {
  return draft ? queryApprovedTestimonials(true) : getCachedApprovedTestimonials();
}
