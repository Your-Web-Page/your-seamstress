import type { MetadataRoute } from 'next';
import { buildSitemapEntries } from '@/lib/seo/sitemap';

/**
 * Full sitemap: every published page, service, project and post.
 * Prerendered at build time, then refreshed when CMS content changes.
 */
export const dynamic = 'force-static';
export const revalidate = false;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemapEntries();
}
