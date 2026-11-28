import { revalidatePath, revalidateTag } from 'next/cache';
import { request as httpRequest } from 'node:http';
import type { CollectionConfig, GlobalConfig, Payload, PayloadRequest, Where } from 'payload';
import { canonicalPagePath, projectPath } from '@/lib/routes';

let cacheRefresh: Promise<void> | null = null;
let cacheRefreshTimer: ReturnType<typeof setTimeout> | null = null;
let cacheRefreshResolve: (() => void) | null = null;

const EXPECTED_OUTSIDE_REQUEST = [
  "can't be called during render",
  'static generation store missing',
  'revalidate-in-use-cache',
];

/**
 * Next's revalidation APIs require an active request. Payload jobs run without
 * one, so ask the running server to perform the same cache bust over HTTP.
 * The endpoint authenticates with the existing server-only Payload secret.
 */
function sendCacheRefresh(secret: string): Promise<void> {
  const port = process.env.PORT?.trim();
  const base = `http://127.0.0.1:${port && port !== '0' ? port : 3001}`;

  return new Promise<void>((resolve, reject) => {
    const request = httpRequest(
      `${base}/api/revalidate-all`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${secret}` },
      },
      (response) => {
        response.resume();
        response.on('end', () => {
          if (response.statusCode && response.statusCode >= 200 && response.statusCode < 300) {
            resolve();
            return;
          }
          reject(new Error(`status ${response.statusCode ?? 'unknown'}`));
        });
      },
    );

    request.setTimeout(10_000, () => request.destroy(new Error('timed out')));
    request.on('error', reject);
    request.end();
  });
}

function requestCacheRefresh(): Promise<void> {
  if (cacheRefresh) return cacheRefresh;

  const secret = process.env.PAYLOAD_SECRET;
  if (!secret) {
    console.warn('[cms-cache] PAYLOAD_SECRET is missing; scheduled changes cannot bust the cache');
    return Promise.resolve();
  }

  // A publish can fire several revalidation hooks at once. Debounce the burst
  // into one server request, but never skip a later edit: the previous fixed
  // cooldown could swallow a second save made seconds after the first.
  cacheRefresh = new Promise<void>((resolve) => {
    cacheRefreshResolve = resolve;
  });

  cacheRefreshTimer = setTimeout(() => {
    cacheRefreshTimer = null;
    void sendCacheRefresh(secret)
      .catch((error) => {
        console.error('[cms-cache] remote cache refresh failed:', error);
      })
      .finally(() => {
        cacheRefresh = null;
        cacheRefreshResolve?.();
        cacheRefreshResolve = null;
      });
  }, 250);

  return cacheRefresh;
}

/**
 * Payload jobs (scheduled publish, cron tasks) run outside a Next.js request,
 * where revalidateTag/revalidatePath are not allowed. Content caches have no
 * time-based TTL, so those jobs ask the running server to perform an
 * authenticated cache bust over HTTP.
 */
function safelyRevalidate(run: () => void): void {
  try {
    run();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (EXPECTED_OUTSIDE_REQUEST.some((fragment) => message.includes(fragment))) {
      console.warn('[cms-cache] revalidation skipped outside a request; requesting a server cache refresh');
      void requestCacheRefresh();
      return;
    }
    console.error('[cms-cache] revalidation failed:', message);
  }
}

/** Content endpoints assembled from several CMS collections or settings. */
export const CMS_METADATA_REVALIDATE_PATHS = [
  '/sitemap',
  '/sitemap.xml',
  '/feed.xml',
  '/news-sitemap.xml',
  '/llms.txt',
] as const;

/** The public listing page each collection feeds, refreshed on every change. */
const COLLECTION_LISTING_PATHS: Record<string, string[]> = {
  services: ['/services'],
  projects: ['/gallery'],
  newsletter: ['/threads'],
  'newsletter-categories': ['/threads'],
  faqs: ['/faq'],
  testimonials: ['/testimonials'],
  'testimonial-sources': ['/testimonials'],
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
      if (value === 'newsletters' || value === 'threads') return '/threads';
      return canonicalPagePath(value);
    case 'services':
      return `/services/${value}`;
    case 'projects':
      return projectPath(value);
    case 'newsletter':
      return `/threads/${value}`;
    default:
      return null;
  }
}

/**
 * Every published page whose layout renders this collection - for example any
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
      .map((pageSlug) => {
        if (pageSlug === 'newsletters' || pageSlug === 'threads') return '/threads';
        return canonicalPagePath(pageSlug);
      });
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
  // Newsletter documents are cached with their category populated (depth 2), so
  // a category rename has to clear the newsletter cache as well.
  if (slug === 'newsletter-categories') {
    safelyRevalidate(() => revalidateTag('collection-newsletter', { expire: 0 }));
  }
  // Testimonial queries cache the populated source name, so renaming or
  // deleting a source must refresh the testimonial cache too.
  if (slug === 'testimonial-sources') {
    safelyRevalidate(() => revalidateTag('collection-testimonials', { expire: 0 }));
  }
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

  for (const path of CMS_METADATA_REVALIDATE_PATHS) {
    safelyRevalidate(() => revalidatePath(path));
  }
}

export function revalidateCmsGlobal(slug: string): void {
  safelyRevalidate(() => revalidateTag(`global-${slug}`, { expire: 0 }));
  safelyRevalidate(() => revalidatePath('/', 'layout'));
  for (const path of CMS_METADATA_REVALIDATE_PATHS) {
    safelyRevalidate(() => revalidatePath(path));
  }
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
        // Deleting must never leave a cached copy of the document behind. The
        // targeted paths above cover the known slug, but a delete can also be
        // reached under an old slug, a page slug stored with a prefix, or a
        // document whose slug is missing from the hook payload. Purging the
        // root layout clears every prerendered route at once, so no deleted
        // page, listing entry, feed entry or sitemap entry survives. Deletes are
        // rare, so the full re-render cost is acceptable.
        safelyRevalidate(() => revalidatePath('/', 'layout'));
        return doc;
      },
    ],
  };
}

export function cmsMediaCacheHooks(): NonNullable<CollectionConfig['hooks']> {
  return {
    afterChange: [
      async ({ doc, req, operation }) => {
        await revalidateCmsCollection(req.payload, 'media', doc, req);
        for (const slug of ['services', 'projects', 'newsletter']) {
          await revalidateCmsCollection(req.payload, slug, undefined, req);
        }
        // Replacing or re-cropping an image changes the URLs already embedded
        // in cached pages; page blocks can use media too, so clear them all.
        if (operation === 'update') {
          safelyRevalidate(() => revalidatePath('/', 'layout'));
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
        // A deleted image can leave a broken or cached figure on any page.
        safelyRevalidate(() => revalidatePath('/', 'layout'));
        return doc;
      },
    ],
  };
}

/**
 * Macro values are resolved into cached pages, FAQs, services, projects,
 * newsletters and the chrome. A macro edit invalidates every one of those
 * cached readers plus the metadata routes that quote contact details.
 */
export function revalidateCmsMacros(): void {
  for (const tag of [
    'collection-macros',
    'collection-pages',
    'collection-services',
    'collection-projects',
    'collection-newsletter',
    'collection-faqs',
    'collection-testimonials',
    'global-settings',
    'global-navigation',
    'global-footer',
  ]) {
    safelyRevalidate(() => revalidateTag(tag, { expire: 0 }));
  }

  safelyRevalidate(() => revalidateTag('site-sitemap', { expire: 0 }));
  safelyRevalidate(() => revalidatePath('/', 'layout'));

  for (const path of CMS_METADATA_REVALIDATE_PATHS) {
    safelyRevalidate(() => revalidatePath(path));
  }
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
