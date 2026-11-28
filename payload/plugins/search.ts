import { searchPlugin } from '@payloadcms/plugin-search';
import type { Payload, PayloadRequest } from 'payload';
import { categoryTitle } from '@/lib/cms/mappers';
import { lexicalToPlainText } from '@/lib/lexical/text';

/**
 * The search index stores plain text, so resolve a category relationship to its
 * title. `value` may be a populated document, a legacy select string, an id or
 * an ObjectId, depending on where the sync runs from.
 */
async function resolveCategory(value: unknown, payload: Payload, req: PayloadRequest): Promise<string> {
  const title = categoryTitle(value);
  if (title) return title;
  if (typeof value !== 'object' || value === null) return '';

  const record = value as { id?: unknown; toString?: () => string };
  const id =
    typeof record.id === 'string'
      ? record.id
      : typeof record.toString === 'function'
        ? record.toString()
        : '';
  if (!id || id === '[object Object]') return '';

  const parent = await payload
    .findByID({
      collection: 'newsletter-categories',
      id,
      depth: 0,
      req,
      overrideAccess: false,
    })
    .catch(() => null);
  return parent ? String(parent.title) : '';
}

export function createSearchPlugin() {
  return searchPlugin({
    collections: ['pages', 'services', 'projects', 'newsletter', 'faqs'],
    defaultPriorities: {
      pages: 20,
      services: 15,
      projects: 12,
      newsletter: 10,
      faqs: 8,
    },
    beforeSync: async ({ collectionSlug, originalDoc, payload, req, searchDoc }) => ({
      ...searchDoc,
      category:
        collectionSlug === 'newsletter'
          ? await resolveCategory(originalDoc?.category, payload, req)
          : categoryTitle(originalDoc?.category),
      excerpt:
        lexicalToPlainText(originalDoc?.excerpt) ||
        originalDoc?.metaDescription ||
        lexicalToPlainText(originalDoc?.summary),
      slug: originalDoc?.slug,
    }),
    searchOverrides: {
      fields: ({ defaultFields }) => [
        ...defaultFields,
        { name: 'category', type: 'text' },
        { name: 'excerpt', type: 'textarea' },
        { name: 'slug', type: 'text' },
      ],
    },
  });
}
