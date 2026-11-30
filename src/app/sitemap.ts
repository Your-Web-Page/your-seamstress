/** Module for sitemap (app/sitemap.ts). */
import type { MetadataRoute } from 'next';
import { buildSitemapEntries } from '@abdulmalik813/yourweb-core/lib/seo/sitemap';

/**
 * Full sitemap: every published page, service, project and post.
 * Prerendered at build time, then refreshed when CMS content changes.
 */
export const dynamic = 'force-static';
/** revalidate. */
export const revalidate = false;

/** sitemap. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemapEntries();
}
