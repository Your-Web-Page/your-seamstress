/** Module for route (app/sitemaps/[section]/news/route.ts). */
import { getCmsPosts, getCmsSettings } from '@your-web-page/yourweb-core/lib/cms';
import {
  contentRoutes,
  sectionForSegment,
  sectionPath,
} from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { buildNewsSitemap } from '@your-web-page/yourweb-core/lib/seo/news-feed';
import { getBaseUrl } from '@your-web-page/yourweb-core/lib/seo/seo';

/** dynamic. */
export const dynamic = 'force-dynamic';

/**
 * GET.
 * @param _request - The request parameter.
 * @param props - The props parameter.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ section: string }> },
): Promise<Response> {
  const { section: segment } = await params;
  const [posts, settings] = await Promise.all([getCmsPosts(), getCmsSettings()]);
  const routes = contentRoutes(settings);

  if (sectionForSegment(segment, routes) !== 'posts' || routes.posts.enabled === false) {
    return new Response('Sitemap not found', { status: 404 });
  }

  const xml = await buildNewsSitemap(
    posts,
    getBaseUrl(),
    settings?.seoName || settings?.brand || '',
    Date.now(),
    sectionPath('posts', routes),
  );

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
