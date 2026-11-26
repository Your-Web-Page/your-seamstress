import { getCmsThreads, getCmsSettings } from '@/lib/cms';
import { buildNewsSitemap } from '@/lib/news-feed';
import { getBaseUrl } from '@/lib/seo';

export const dynamic = 'force-static';
export const revalidate = false;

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
