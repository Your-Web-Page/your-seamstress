import { getCmsNewsletters, getCmsSettings } from '@/lib/cms';
import { buildRssFeed } from '@/lib/news-feed';
import { getBaseUrl } from '@/lib/seo';

// Prerendered at build time; revalidated hourly or when newsletters change.
export const dynamic = 'force-static';
export const revalidate = 3600;

export async function GET() {
  const base = getBaseUrl();
  const [newsletters, settings] = await Promise.all([getCmsNewsletters(), getCmsSettings()]);
  const brand = settings?.brand || 'Your Seamstress';
  const description =
    settings?.meta?.description || 'Practical reading on websites, online stores and custom software.';

  const xml = buildRssFeed(newsletters, base, brand, description);

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
