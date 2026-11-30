/** Module for robots (app/robots.ts). */
import type { MetadataRoute } from 'next';
import { getCmsSettings } from '@abdulmalik813/yourweb-core/lib/cms';
import {
  CONTENT_SECTION_KEYS,
  contentRoutes,
  newsSitemapPath,
  sectionSitemapPath,
} from '@abdulmalik813/yourweb-core/lib/routing/content-routes';
import { getBaseUrl } from '@abdulmalik813/yourweb-core/lib/seo/seo';

/** dynamic. */
export const dynamic = 'force-static';
/** revalidate. */
export const revalidate = false;

/** robots. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = getBaseUrl();
  const settings = await getCmsSettings();
  const routes = contentRoutes(settings);

  return {
    rules: [
      {
        userAgent: '*',
        // Longest match wins, so the media allow rule below overrides /api/
        // and lets Google crawl uploaded images served from /api/media/file/.
        allow: ['/', '/api/media/'],
        disallow: [
          '/admin',
          '/api/',
          '/api/graphql',
          '/api/form-submissions',
          '/api/posts/',
          '/api/seed',
          '/api/core/draft/',
          '/unsubscribe',
        ],
      },
    ],
    sitemap: [
      `${base}/sitemap.xml`,
      ...CONTENT_SECTION_KEYS.flatMap((section) =>
        routes[section].enabled === false
          ? []
          : [`${base}${sectionSitemapPath(section, routes)}`],
      ),
      ...(routes.posts.enabled === false ? [] : [`${base}${newsSitemapPath(routes)}`]),
    ],
  };
}
