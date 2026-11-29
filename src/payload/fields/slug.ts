/** Module for slug (payload/fields/slug.ts). */
import { ValidationError, type CollectionBeforeValidateHook, type TextField } from 'payload';
import { configuredSectionSlugs, cleanSectionSlug } from '@/lib/routing/content-routes';

/** SingleTextField type. */
type SingleTextField = Extract<TextField, { hasMany?: false }>;

/** Convert any string to a URL-safe slug */
export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Normalize each segment separately so nested page paths retain their slashes. */
export function toPageSlug(value: string): string {
  return value.trim().replace(/^\/+|\/+$/g, '').split('/').map(toSlug).join('/');
}

/**
 * validatePageSlug.
 * @param slug - The slug parameter.
 * @param sectionSlugs - The section slugs parameter.
 */
export function validatePageSlug(slug: string, sectionSlugs: string[] = []): true | string {
  if (!slug || slug.split('/').some((segment) => !segment)) {
    return 'Enter a page slug with a non-empty name between each slash, such as test/more.';
  }
  const segments = slug.split('/');
  // /preview owns its whole subtree (draft previews mirror public paths there),
  // so no page may start with that segment.
  if (['preview', 'unsubscribe', 'admin', 'api', 'robotstxt', 'sitemapxml', '_next', 'projects'].includes(segments[0])) {
    return `/${slug} is reserved for an existing site route. Choose another page slug.`;
  }

  const sectionPageSlugs = new Set(['services', 'gallery', 'posts']);
  const configuredSlugs = new Set(sectionSlugs.flatMap((value) => {
    const cleaned = cleanSectionSlug(value);
    return cleaned ? [cleaned] : [];
  }));
  // The stable gallery/posts/services page documents own their root path. A
  // custom section slug (or any nested page path under a section) does not,
  // because it would collide with the section landing/detail URLs.
  if (segments.length === 1) {
    if (configuredSlugs.has(segments[0]) && !sectionPageSlugs.has(segments[0])) {
      return `/${slug} is reserved for the configured section route. Choose another page slug.`;
    }
    return true;
  }
  if (sectionPageSlugs.has(segments[0]) || configuredSlugs.has(segments[0])) {
    return `/${slug} is reserved for existing site content. Choose another page slug.`;
  }
  return true;
}

/**
 * A `beforeValidate` collection hook that auto-fills `slug` from `sourceField`
 * when the document is new (no existing slug) or when the slug is explicitly empty.
 *
 * Usage: add to `hooks.beforeValidate` on the collection.
 */
export function makeSlugHook(sourceField = 'title', allowNested = false): CollectionBeforeValidateHook {
  return async ({ data, originalDoc, req }) => {
    const incomingSlug = data?.slug;
    const source = data?.[sourceField] ?? originalDoc?.[sourceField];
    const raw = typeof incomingSlug === 'string' && incomingSlug.trim()
      ? incomingSlug
      : incomingSlug === undefined && originalDoc?.slug
        ? originalDoc.slug
        : source;

    if (typeof raw !== 'string') return data;
    const slug = allowNested ? toPageSlug(raw) : toSlug(raw);
    if (allowNested) {
      let sectionSlugs: string[] = [];
      try {
        const settings = req?.payload
          ? await req.payload.findGlobal({ slug: 'settings', depth: 0, overrideAccess: true })
          : null;
        sectionSlugs = configuredSectionSlugs(settings?.contentRoutes);
      } catch {
        // Keep the static page-route guard when Settings cannot be read.
      }
      const result = validatePageSlug(slug, sectionSlugs);
      if (result !== true) {
        throw new ValidationError({ collection: 'pages', errors: [{ path: 'slug', message: result }], req });
      }
    }
    return { ...data, slug };
  };
}

/**
 * Returns a Payload `Field` config for slug with:
 * - Custom admin UI component (lock/unlock auto-generate from `watchField`)
 * - `beforeValidate` auto-generation server-side as a fallback
 *
 * @param watchField - The field name to watch/generate from (default: 'title')
 * @param overrides  - Any Field overrides to merge in
 */
export function slugField(watchField = 'title', overrides: Partial<SingleTextField> = {}, allowNested = false): SingleTextField {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      components: {
        Field: {
          path: '@/payload/components/SlugField#SlugField',
          clientProps: {
            watchField,
            allowNested,
          },
        },
      },
    },
    ...overrides,
  };
}
