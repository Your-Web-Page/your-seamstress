import type { MetadataRoute } from 'next';
import { getCmsThreads, getCmsPages, getCmsProjects, getCmsServices } from '@/lib/cms';
import { resolveImageUrl, type PayloadMediaObject } from '@/lib/media';
import { getBaseUrl } from '@/lib/seo';

/**
 * Prerendered at build time, then refreshed only when CMS content changes or
 * a new deployment replaces the build (the collection hooks invalidate it).
 */
export const dynamic = 'force-static';
export const revalidate = false;

type SitemapEntry = MetadataRoute.Sitemap[number];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getBaseUrl();
  const [pages, services, projects, threads] = await Promise.all([
    getCmsPages(),
    getCmsServices(),
    getCmsProjects(),
    getCmsThreads(),
  ]);

  const entries: MetadataRoute.Sitemap = [];
  const seen = new Set<string>();

  const absoluteImage = (image?: PayloadMediaObject | null): string[] | undefined => {
    // Normalise first so an image uploaded under a dev origin cannot leak a
    // localhost URL into the production sitemap.
    const url = resolveImageUrl(image, 'og');
    if (!url) return undefined;
    return [url.startsWith('http') ? url : `${base}${url.startsWith('/') ? url : `/${url}`}`];
  };

  const add = (
    path: string,
    lastModified: string | Date | undefined,
    changeFrequency: SitemapEntry['changeFrequency'],
    priority: number,
    images?: string[],
  ) => {
    const url = `${base}${path === '/' ? '' : path}`;
    if (seen.has(url)) return;
    seen.add(url);
    entries.push({
      url,
      ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
      changeFrequency,
      priority,
      ...(images?.length ? { images } : {}),
    });
  };

  const home = pages.find((page: any) => page.slug === 'home');

  add('/', home?.updatedAt, 'daily', 1);

  const threadPage = (pages as any[]).find((page) => page.slug === 'threads' || page.slug === 'newsletters');
  if (threadPage) add('/threads', threadPage.updatedAt, 'daily', 0.8);

  for (const page of pages as any[]) {
    const slug = typeof page.slug === 'string' ? page.slug.trim() : '';
    if (!slug || slug === 'home' || slug === 'threads' || slug === 'newsletters') continue;
    add(`/${slug}`, page.updatedAt, 'weekly', 0.8);
  }

  for (const service of services) {
    add(`/services/${service.slug}`, service.updatedAt, 'monthly', 0.85, absoluteImage(service.image as PayloadMediaObject | null));
  }

  for (const project of projects) {
    add(`/our-work/${project.slug}`, project.updatedAt, 'monthly', 0.7, absoluteImage(project.image as PayloadMediaObject | null));
  }

  for (const entry of threads) {
    add(
      `/threads/${entry.slug}`,
      entry.updatedAt ?? entry.isoDate,
      'weekly',
      0.75,
      absoluteImage(entry.image as PayloadMediaObject | null),
    );
  }

  add('/sitemap', undefined, 'monthly', 0.3);

  return entries;
}
