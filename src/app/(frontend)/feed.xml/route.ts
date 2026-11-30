/** Module for route (app/feed.xml/route.ts). */
import { getCmsPosts, getCmsSettings } from '@your-web-page/yourweb-core/lib/cms';
import { contentRoutes, sectionPath } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { buildRssFeed } from '@your-web-page/yourweb-core/lib/seo/news-feed';
import { getBaseUrl } from '@your-web-page/yourweb-core/lib/seo/seo';

// Prerendered at build time; refreshed on CMS edits or a new deployment.
/** dynamic. */
export const dynamic = 'force-static';
/** revalidate. */
export const revalidate = false;

/** GET. */
export async function GET() {
  const base = getBaseUrl();
  const [posts, settings] = await Promise.all([getCmsPosts(), getCmsSettings()]);
  const brand = settings?.seoName || settings?.brand || '';
  const description = settings?.meta?.description ?? '';

  const routes = contentRoutes(settings);
  // The feed carries the Posts section; when that is switched off, so is it.
  if (routes.posts.enabled === false) {
    return new Response('Feed not found', { status: 404 });
  }
  const xml = buildRssFeed(
    posts,
    base,
    brand,
    description,
    sectionPath('posts', routes),
    routes.posts.label,
  );

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
