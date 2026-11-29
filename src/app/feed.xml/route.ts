/** Module for route (app/feed.xml/route.ts). */
import { getCmsPosts, getCmsSettings } from '@/lib/cms';
import { contentRoutes, sectionPath } from '@/lib/routing/content-routes';
import { buildRssFeed } from '@/lib/seo/news-feed';
import { getBaseUrl } from '@/lib/seo/seo';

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
