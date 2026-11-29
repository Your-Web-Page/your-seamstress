/** Module for sitemap (lib/seo/sitemap.ts). */
import { Readable } from 'node:stream';
import type { MetadataRoute } from 'next';
import { ErrorLevel, SitemapStream, streamToPromise } from 'sitemap';
import {
  getCmsPages,
  getCmsPosts,
  getCmsProjects,
  getCmsServices,
  getCmsSettings,
} from '@/lib/cms';
import {
  contentRoutes,
  pageSectionKey,
  sectionPath,
  type ContentSectionKey,
} from '@/lib/routing/content-routes';
import { resolveImageUrl, type PayloadMediaObject } from '@/lib/media/media';
import { getBaseUrl } from '@/lib/seo/seo';

/** SitemapEntry type. */
type SitemapEntry = MetadataRoute.Sitemap[number];

const SECTION_KEYS: ContentSectionKey[] = ['services', 'projects', 'posts'];

/**
 * absoluteImage.
 * @param image - The image parameter.
 * @param base - The base parameter.
 */
function absoluteImage(
  image: PayloadMediaObject | null | undefined,
  base: string,
): string[] | undefined {
  const url = resolveImageUrl(image, 'og');
  if (!url) return undefined;
  return [url.startsWith('http') ? url : `${base}${url.startsWith('/') ? url : `/${url}`}`];
}

/**
 * Build one sitemap from the same CMS data the site renders. With no section,
 * this is the full sitemap; with a section, it contains that section's landing
 * page and detail pages only.
 */
export async function buildSitemapEntries(
  section?: ContentSectionKey,
): Promise<SitemapEntry[]> {
  const base = getBaseUrl();
  const [pages, services, projects, posts, settings] = await Promise.all([
    getCmsPages(),
    getCmsServices(),
    getCmsProjects(),
    getCmsPosts(),
    getCmsSettings(),
  ]);
  const routes = contentRoutes(settings);
  const entries: SitemapEntry[] = [];
  const seen = new Set<string>();

  const add = (
    path: string,
    lastModified: string | Date | undefined,
    changeFrequency: NonNullable<SitemapEntry['changeFrequency']>,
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

  if (!section) {
    const home = pages.find((page: any) => page.slug === 'home');
    add('/', home?.updatedAt, 'daily', 1);
  }

  const sectionPages = new Map<ContentSectionKey, any>();
  for (const page of pages as any[]) {
    const pageSection = pageSectionKey(page.slug);
    if (pageSection && !sectionPages.has(pageSection)) {
      sectionPages.set(pageSection, page);
    }
  }

  // Only list a section landing page when its published CMS page exists;
  // otherwise the sitemap would advertise a URL that renders a 404.
  for (const key of SECTION_KEYS) {
    if (section && section !== key) continue;
    // A switched-off section has no public pages to list.
    if (routes[key].enabled === false) continue;
    const page = sectionPages.get(key);
    if (!page) continue;
    add(
      sectionPath(key, routes),
      page.updatedAt,
      key === 'posts' ? 'daily' : 'weekly',
      0.8,
    );
  }

  for (const page of pages as any[]) {
    const slug = typeof page.slug === 'string' ? page.slug.trim() : '';
    if (!slug || slug === 'home') continue;
    if (pageSectionKey(slug)) continue;
    if (section || slug === 'sitemap') continue;
    add(`/${slug}`, page.updatedAt, 'weekly', 0.8);
  }

  if (!section || section === 'services') {
    for (const service of services) {
      add(
        sectionPath('services', routes, service.slug),
        service.updatedAt,
        'monthly',
        0.85,
        absoluteImage(service.image as PayloadMediaObject | null, base),
      );
    }
  }

  if (!section || section === 'projects') {
    for (const project of projects) {
      add(
        sectionPath('projects', routes, project.slug),
        project.updatedAt,
        'monthly',
        0.7,
        absoluteImage(project.image as PayloadMediaObject | null, base),
      );
    }
  }

  if ((!section || section === 'posts') && routes.posts.enabled !== false) {
    for (const entry of posts) {
      add(
        sectionPath('posts', routes, entry.slug),
        entry.updatedAt ?? entry.isoDate,
        'weekly',
        0.75,
        absoluteImage(entry.image as PayloadMediaObject | null, base),
      );
    }
  }

  if (!section) add('/sitemap', undefined, 'monthly', 0.3);

  return entries;
}

/** Render sitemap entries as a standards-compliant XML urlset. */
export async function renderSitemapXml(entries: SitemapEntry[]): Promise<string> {
  const base = getBaseUrl();
  const stream = new SitemapStream({ hostname: base, level: ErrorLevel.THROW });

  const items = entries.map((entry) => {
    const path = entry.url.startsWith(base)
      ? entry.url.slice(base.length) || '/'
      : entry.url;
    return {
      url: path,
      ...(entry.lastModified ? { lastmod: entry.lastModified } : {}),
      changefreq: entry.changeFrequency,
      priority: entry.priority,
      ...(entry.images?.length
        ? { img: entry.images.map((url) => ({ url })) }
        : {}),
    };
  });

  const xml = await streamToPromise(Readable.from(items).pipe(stream));
  return xml.toString();
}

