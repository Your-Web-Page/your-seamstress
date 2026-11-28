import { getCmsThreads, getCmsSettings } from '@/lib/cms';
import { buildNewsSitemap } from '@/lib/news-feed';
import { getBaseUrl } from '@/lib/seo';

export const dynamic = 'force-static';
// The 48-hour news window changes with time even when no content changes.
export const revalidate = 3600;

export async function GET() {
  const base = getBaseUrl();
  const [newsletters, settings] = await Promise.all([getCmsThreads(), getCmsSettings()]);
  const publicationName = settings?.brand || 'Your Seamstress';
  const xml = await buildNewsSitemap(newsletters, base, publicationName);

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
