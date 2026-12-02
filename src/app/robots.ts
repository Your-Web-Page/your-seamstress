/** Module for robots (app/robots.ts). */
import type { MetadataRoute } from 'next';
import { getCmsSettings } from '@your-web-page/yourweb-core/lib/cms';
import {
  contentRoutes,
  contentSectionKeys,
  feedRoute,
  newsSitemapPath,
  sectionSitemapPath,
} from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { getBaseUrl } from '@your-web-page/yourweb-core/lib/seo/seo';

/** dynamic. */
export const dynamic = 'force-static';
/** revalidate. */
export const revalidate = false;

/** robots. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = getBaseUrl();
  const settings = await getCmsSettings();
  const routes = contentRoutes(settings);
  const newsSitemap = newsSitemapPath(routes);
  const feedEnabled = feedRoute(routes)?.enabled !== false;

  return {
    rules: [
      {
        userAgent: '*',
        // Longest match wins, so the media allow rule below overrides /api/
        // and lets Google crawl uploaded images served from /api/media/file/.
        allow: ['/', '/api/media/'],
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: [
      `${base}/sitemap.xml`,
      ...contentSectionKeys().flatMap((section) =>
        routes[section].enabled === false
          ? []
          : [`${base}${sectionSitemapPath(section, routes)}`],
      ),
      ...(newsSitemap && feedEnabled ? [`${base}${newsSitemap}`] : []),
    ],
  };
}
