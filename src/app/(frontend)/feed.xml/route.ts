/** Module for route (app/feed.xml/route.ts). */
import { getCmsPosts, getCmsSettings } from '@your-web-page/yourweb-core/lib/cms';
import {
  contentRoutes,
  feedGroup,
  feedRoute,
  sectionPath,
} from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { buildRssFeed } from '@your-web-page/yourweb-core/lib/seo/news-feed';
import { getBaseUrl } from '@your-web-page/yourweb-core/lib/seo/seo';

// Rendered per request: a prerendered route handler cannot be invalidated at
// runtime, so a new post would stay out of the feed until the next deploy. The
// posts and settings it reads are still cached and revalidated by tag.
/** dynamic. */
export const dynamic = 'force-dynamic';

/** GET. */
export async function GET() {
  const base = getBaseUrl();
  const [posts, settings] = await Promise.all([getCmsPosts(), getCmsSettings()]);
  const brand = settings?.seoName || settings?.brand || '';
  const description = settings?.meta?.description ?? '';

  const routes = contentRoutes(settings);
  // The site marks one group as the feed with `feed: true`; when it or the
  // group's section switch is off, there is no feed to serve.
  const feed = feedRoute(routes);
  const feedKey = feedGroup()?.key;
  if (!feed || !feedKey || feed.enabled === false) {
    return new Response('Feed not found', { status: 404 });
  }
  const xml = buildRssFeed(
    posts,
    base,
    brand,
    description,
    sectionPath(feedKey, routes),
    feed.label,
  );

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
