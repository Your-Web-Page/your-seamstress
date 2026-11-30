/** Module for route (app/llms.txt/route.ts). */
import { buildLlmsTxt } from '@your-web-page/yourweb-core/lib/seo/llms';

/**
 * Prerendered at build time like the sitemap, then refreshed on CMS edits or
 * a new deployment.
 */
export const dynamic = 'force-static';
/** revalidate. */
export const revalidate = false;

/** GET. */
export async function GET() {
  return new Response(await buildLlmsTxt(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
