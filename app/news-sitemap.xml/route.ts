import { getCmsNewsletters, getCmsSettings } from '@/lib/cms';
import { buildNewsSitemap } from '@/lib/news-feed';
import { getBaseUrl } from '@/lib/seo';

export const revalidate = 900;

export async function GET() {
  const base = getBaseUrl();
  const [newsletters, settings] = await Promise.all([getCmsNewsletters(), getCmsSettings()]);
  const publicationName = settings?.brand || 'Your Seamstress';
  const xml = await buildNewsSitemap(newsletters, base, publicationName);

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=900, s-maxage=900',
    },
  });
}
