/**
 * Helper for resolving catch-all Next.js route slugs to CMS page documents and route metadata.
 */

import { getCmsPage, getCmsSettings } from '@/lib/cms';
import { contentRoutes, pageLookupSlug } from '@/lib/routing/content-routes';
import type { ContentRoutes } from '@/lib/routing/content-routes';

/** Shape returned by {@link resolvePageContent}. */
export interface ResolvedPage {
  /** The fetched CMS page, or `null` when the slug maps to a detail route. */
  page: Awaited<ReturnType<typeof getCmsPage>>;
  /** Whether the slug resolves to the site root. */
  isHome: boolean;
  /** All configured content routes derived from Settings. */
  routes: ContentRoutes;
  /** The raw Settings document. */
  settings: Awaited<ReturnType<typeof getCmsSettings>>;
}

/**
 * Resolves a catch-all slug to its CMS page (or `null` for detail routes).
 *
 * Both the public and preview catch-all routes share this lookup:
 *   settings → routes → canonical page slug → CMS page document.
 *
 * @param slug - Path segments from the Next.js `params.slug` array.
 * @param draft - Pass `true` to read from the Payload draft API.
 */
export async function resolvePageContent(slug: string[], draft: boolean): Promise<ResolvedPage> {
  const settings = await getCmsSettings(draft);
  const routes = contentRoutes(settings);
  const pageSlug = pageLookupSlug(slug, routes);
  const page = pageSlug ? await getCmsPage(pageSlug.join('/'), draft) : null;
  return { page, isHome: slug.length === 0, routes, settings };
}
