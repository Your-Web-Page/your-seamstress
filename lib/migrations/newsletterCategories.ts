import type { Payload } from 'payload';
import { toSlug } from '../../payload/fields/slug';

const OBJECT_ID = /^[a-f\d]{24}$/i;

/** A value left over from the old `select` field, e.g. "Guide" or "Notes". */
function legacyCategoryTitle(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const title = value.trim();
  return title && !OBJECT_ID.test(title) ? title : null;
}

/**
 * Newsletter categories used to be a hardcoded select. Convert any document
 * that still stores an old option name into a relationship to the
 * newsletter-categories collection, creating the category when it is missing.
 * Idempotent: documents that already store an id are skipped.
 */
export async function migrateLegacyNewsletterCategories(payload: Payload): Promise<number> {
  const categoryIds = new Map<string, string>();
  let migrated = 0;

  for (const draft of [false, true] as const) {
    const newsletters = await payload.find({
      collection: 'newsletter',
      limit: 1000,
      pagination: false,
      depth: 0,
      draft,
      overrideAccess: true,
    });

    for (const doc of newsletters.docs) {
      const record = doc as { _status?: string | null; category?: unknown };
      const status = record._status;
      if (draft ? status !== 'draft' : status !== 'published') continue;

      const title = legacyCategoryTitle(record.category);
      if (!title) continue;

      let categoryId = categoryIds.get(title);
      if (!categoryId) {
        const existing = await payload.find({
          collection: 'newsletter-categories',
          where: { title: { equals: title } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        });
        let category = existing.docs[0];
        if (!category) {
          try {
            category = await payload.create({
              collection: 'newsletter-categories',
              data: { title, slug: toSlug(title) },
              overrideAccess: true,
            });
          } catch (error) {
            // Another build worker may have created it first; the unique title
            // makes the loser fail here, so reuse the winner's row.
            const retry = await payload.find({
              collection: 'newsletter-categories',
              where: { title: { equals: title } },
              limit: 1,
              depth: 0,
              overrideAccess: true,
            });
            category = retry.docs[0];
            if (!category) throw error;
          }
        }
        categoryId = String(category.id);
        categoryIds.set(title, categoryId);
      }

      await payload.update({
        collection: 'newsletter',
        id: doc.id,
        data: { category: categoryId },
        draft,
        overrideAccess: true,
      });
      migrated += 1;
    }
  }

  return migrated;
}
