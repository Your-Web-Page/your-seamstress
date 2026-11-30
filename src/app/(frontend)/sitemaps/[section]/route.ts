/** Module for route (app/sitemaps/[section]/route.ts). */
import { getCmsSettings } from '@your-web-page/yourweb-core/lib/cms';
import {
  contentRoutes,
  sectionForSegment,
} from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { buildSitemapEntries, renderSitemapXml } from '@your-web-page/yourweb-core/lib/seo/sitemap';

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
  const settings = await getCmsSettings();
  const routes = contentRoutes(settings);
  const section = sectionForSegment(segment, routes);

  if (!section || routes[section].enabled === false) {
    return new Response('Sitemap not found', { status: 404 });
  }

  const entries = await buildSitemapEntries(section);
  if (!entries.length) {
    return new Response('Sitemap not found', { status: 404 });
  }

  const xml = await renderSitemapXml(entries);

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
