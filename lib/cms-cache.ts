import { revalidatePath, revalidateTag } from 'next/cache';
import type { CollectionConfig, GlobalConfig, Payload, PayloadRequest, Where } from 'payload';

const EXPECTED_OUTSIDE_REQUEST = [
  "can't be called during render",
  'static generation store missing',
  'revalidate-in-use-cache',
];

/**
 * Payload jobs (scheduled publish, cron tasks) run outside a Next.js request,
 * where revalidateTag/revalidatePath are not allowed. The CMS caches all carry
 * a 5-minute TTL, so the site still picks the change up shortly after.
 */
function safelyRevalidate(run: () => void): void {
  try {
    run();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (EXPECTED_OUTSIDE_REQUEST.some((fragment) => message.includes(fragment))) {
      console.warn('[cms-cache] revalidation skipped outside a request; TTL will refresh the cache');
      return;
    }
    console.error('[cms-cache] revalidation failed:', message);
  }
}

/** The public listing page each collection feeds, refreshed on every change. */
const COLLECTION_LISTING_PATHS: Record<string, string[]> = {
  services: ['/services'],
  projects: ['/our-work'],
  newsletter: ['/newsletters'],
  'newsletter-categories': ['/newsletters'],
  faqs: ['/faq'],
  testimonials: ['/testimonials'],
};

/** Route root of each collection's public pages. A delete purges the whole
 * subtree so a cached detail page cannot survive under an old slug. */
const COLLECTION_ROUTE_ROOTS: Record<string, string> = {
  pages: '/',
  services: '/services',
  projects: '/our-work',
  newsletter: '/newsletters',
};

/** `cardGrid` sources (and the dedicated testimonials block) that pull a
 * collection into a page layout. Used to find every page showing the content. */
const COLLECTION_BLOCK_SOURCES: Record<string, string[]> = {
  services: ['services'],
  projects: ['projects'],
  newsletter: ['newsletter'],
  'newsletter-categories': ['newsletter'],
  faqs: ['faqs'],
  testimonials: ['testimonials'],
};

/** The public page for a single document, when the collection has one. */
function documentPath(slug: string, doc: unknown): string | null {
  if (typeof doc !== 'object' || doc === null) return null;
  const value = (doc as { slug?: unknown }).slug;
  if (typeof value !== 'string' || !value) return null;
  switch (slug) {
    case 'pages':
      return value === 'home' ? '/' : `/${value}`;
    case 'services':
      return `/services/${value}`;
    case 'projects':
      return `/our-work/${value}`;
    case 'newsletter':
      return `/newsletters/${value}`;
    default:
      return null;
  }
}

/**
 * Every published page whose layout renders this collection — for example any
 * page with a `cardGrid` whose source is `services`, plus the dedicated
 * testimonials block. These are the pages whose cached HTML must be refreshed
 * when a document in the collection changes.
 */
async function pagesUsingCollection(
  payload: Payload,
  req: PayloadRequest | undefined,
  slug: string,
): Promise<string[]> {
  const sources = COLLECTION_BLOCK_SOURCES[slug];
  if (!sources?.length) return [];

  const conditions: Where[] = sources.map((source) => ({ 'layout.source': { equals: source } }));
  if (slug === 'testimonials') {
    conditions.push({ 'layout.blockType': { equals: 'testimonials' } });
  }

  try {
    const result = await payload.find({
      collection: 'pages',
      where: { or: conditions },
      limit: 200,
      pagination: false,
      depth: 0,
      draft: false,
      overrideAccess: true,
      select: { slug: true },
      ...(req ? { req } : {}),
    });

    return result.docs
      .map((doc) => String((doc as { slug?: unknown }).slug ?? '').trim())
      .filter(Boolean)
      .map((pageSlug) => (pageSlug === 'home' ? '/' : `/${pageSlug}`));
  } catch (error) {
    console.error(`[cms-cache] could not list pages using ${slug}:`, error);
    return [];
  }
}

/**
 * Refreshes the cache for one collection change: its cache tag, the listing
 * page, the changed document's page, and every other page whose layout shows
 * that collection.
 */
export async function revalidateCmsCollection(
  payload: Payload,
  slug: string,
  doc?: unknown,
  req?: PayloadRequest,
  previousDoc?: unknown,
): Promise<void> {
  // `{ expire: 0 }` instead of the stale-while-revalidate 'max' profile: the
  // next visitor gets freshly rendered HTML while the page stays prerendered.
  safelyRevalidate(() => revalidateTag(`collection-${slug}`, { expire: 0 }));
  safelyRevalidate(() => revalidateTag('site-sitemap', { expire: 0 }));

  const paths = new Set<string>(COLLECTION_LISTING_PATHS[slug] ?? []);

  const detail = documentPath(slug, doc);
  if (detail) paths.add(detail);

  // A renamed document leaves its previous URL cached; refresh that too.
  const previousDetail = documentPath(slug, previousDoc);
  if (previousDetail) paths.add(previousDetail);

  for (const path of await pagesUsingCollection(payload, req, slug)) {
    paths.add(path);
  }

  for (const path of paths) {
    safelyRevalidate(() => revalidatePath(path));
  }

  safelyRevalidate(() => revalidatePath('/sitemap.xml'));
  safelyRevalidate(() => revalidatePath('/feed.xml'));
  safelyRevalidate(() => revalidatePath('/news-sitemap.xml'));
}

export function revalidateCmsGlobal(slug: string): void {
  safelyRevalidate(() => revalidateTag(`global-${slug}`, { expire: 0 }));
  safelyRevalidate(() => revalidatePath('/', 'layout'));
}

export function cmsCollectionCacheHooks(
  slug: string,
): NonNullable<CollectionConfig['hooks']> {
  return {
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        await revalidateCmsCollection(req.payload, slug, doc, req, previousDoc);
        return doc;
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await revalidateCmsCollection(req.payload, slug, doc, req);
        // Purge every cached page under the collection route, not just the
        // deleted document's URL. Covers old slugs and deleted documents whose
        // slug is missing from the hook payload.
        const routeRoot = COLLECTION_ROUTE_ROOTS[slug];
        if (routeRoot) safelyRevalidate(() => revalidatePath(routeRoot, 'layout'));
        return doc;
      },
    ],
  };
}

export function cmsMediaCacheHooks(): NonNullable<CollectionConfig['hooks']> {
  return {
    afterChange: [
      async ({ doc, req }) => {
        await revalidateCmsCollection(req.payload, 'media', doc, req);
        for (const slug of ['services', 'projects', 'newsletter']) {
          await revalidateCmsCollection(req.payload, slug, undefined, req);
        }
        return doc;
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await revalidateCmsCollection(req.payload, 'media', doc, req);
        for (const slug of ['services', 'projects', 'newsletter']) {
          await revalidateCmsCollection(req.payload, slug, undefined, req);
        }
        return doc;
      },
    ],
  };
}

export function cmsGlobalCacheHooks(
  slug: string,
): NonNullable<GlobalConfig['hooks']> {
  return {
    afterChange: [
      ({ doc }) => {
        revalidateCmsGlobal(slug);
        return doc;
      },
    ],
  };
}
