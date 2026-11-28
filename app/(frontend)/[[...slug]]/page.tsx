import type { Metadata } from 'next';
import { getCmsPage, getCmsPages, getCmsProjectBySlug, getCmsProjects, getCmsThreadBySlug, getCmsThreads, getCmsSettings, getCmsServiceBySlug, getCmsServices } from '@/lib/cms';
import { lexicalToPlainText } from '@/lib/lexical/text';
import { buildPageMetadata } from '@/lib/seo';
import { CmsPageLayout } from './CmsPageLayout';
import { DetailPage } from './DetailPage';

/** The sitemap was a fixed route before it became a CMS page. Keep a matching
 * fallback so a database seeded before that change still serves /sitemap; a
 * published CMS page always takes precedence. */
const SITEMAP_FALLBACK_PAGE = {
  slug: 'sitemap',
  title: 'Sitemap',
  meta: {
    title: 'Sitemap | Your Seamstress',
    description:
      'A visual sitemap of Your Seamstress: every page, service, gallery piece and Threads note in one place.',
  },
  layout: [
    {
      blockType: 'hero',
      eyebrow: 'Sitemap',
      title: 'Every page, in one place.',
      lead: 'A visual index of the shop website: pages, services, gallery pieces and notes from the workroom.',
    },
    { blockType: 'sitemap', showXmlLink: true },
  ],
};

/** Public pages are prerendered and stay cached until a CMS edit or a new
 * deployment invalidates them. Draft previews live under /preview instead. */
export const revalidate = false;

/**
 * Pre-render every CMS page, service detail, project detail, and newsletter detail
 * as static HTML at build time. Next.js caches them until the CMS hooks
 * revalidate the relevant cache tags and paths in cms-cache.ts.
 */
export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  try {
    const [pages, services, projects, threads] = await Promise.all([
      getCmsPages(),
      getCmsServices(),
      getCmsProjects(),
      getCmsThreads(),
    ]);

    const params: { slug: string[] }[] = [
      { slug: [] },
    ];

    const pageSlugs = new Set<string>();
    for (const page of pages) {
      const s = String((page as { slug?: unknown }).slug ?? '');
      if (s && s !== 'home' && s !== 'newsletters') {
        pageSlugs.add(s);
        params.push({ slug: s.split('/') });
      }
    }
    if (!pageSlugs.has('sitemap')) params.push({ slug: ['sitemap'] });

    for (const service of services) {
      params.push({ slug: ['services', service.slug] });
    }

    for (const project of projects) {
      params.push({ slug: ['our-work', project.slug] });
    }

    for (const entry of threads) {
      params.push({ slug: ['threads', entry.slug] });
    }

    return params;
  } catch {
    // During local dev without a DB, fall back to dynamic rendering
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug = [] } = await params;
  const cmsPage = await getCmsPage(slug.join('/'));
  const page = cmsPage ?? (slug.length === 1 && slug[0] === 'sitemap' ? SITEMAP_FALLBACK_PAGE : null);
  const settings = await getCmsSettings();
  const settingsMeta = settings?.meta;
  const fallbackImage = settingsMeta?.image;
  if (!page && slug.length === 2) {
    if (slug[0] === 'services') {
      const service = await getCmsServiceBySlug(slug[1]);
      if (service) return buildPageMetadata({
        title: service.meta?.title || settingsMeta?.title || service.title,
        brand: settings?.brand,
        description: service.meta?.description || settingsMeta?.description || service.metaDescription,
        path: `/services/${service.slug}`,
        image: service.meta?.image,
        fallbackImage,
        keywords: [service.title, 'Charlottetown', 'Prince Edward Island', 'Canada'],
      });
    }
    if (slug[0] === 'our-work') {
      const project = await getCmsProjectBySlug(slug[1]);
      if (project) return buildPageMetadata({
        title: project.meta?.title || settingsMeta?.title || project.title,
        brand: settings?.brand,
        description: project.meta?.description || settingsMeta?.description || project.summary,
        path: `/our-work/${project.slug}`,
        image: project.meta?.image,
        fallbackImage,
        keywords: [project.title, project.type, ...project.tags, 'Prince Edward Island'],
      });
    }
    if (slug[0] === 'threads') {
      const entry = await getCmsThreadBySlug(slug[1]);
      if (entry) return buildPageMetadata({
        title: entry.meta?.title || settingsMeta?.title || entry.title,
        brand: settings?.brand,
        description: entry.meta?.description || settingsMeta?.description || entry.excerpt,
        path: `/threads/${entry.slug}`,
        image: entry.meta?.image,
        fallbackImage,
        type: 'article',
        keywords: entry.tags,
        authors: [entry.author?.name || settings?.brand || 'Your Seamstress'],
        publishedTime: new Date(`${entry.isoDate}T09:00:00-04:00`).toISOString(),
        modifiedTime: entry.updatedAt,
        section: entry.category,
        rss: true,
      });
    }
  }
  if (!page) return {};
  const meta = page.meta as { title?: string; description?: string; image?: { url?: string | null; sizes?: { og?: { url?: string | null } } } | null } | undefined;
  const hero = Array.isArray(page.layout)
    ? page.layout.find((block: { blockType?: string }) => block.blockType === 'hero')
    : undefined;
  const path = slug.length ? `/${slug.join('/')}` : '/';
  const isThreads = path === '/threads';
  return buildPageMetadata({
    title: meta?.title || settingsMeta?.title || page.title,
    brand: settings?.brand,
    description: meta?.description || settingsMeta?.description || lexicalToPlainText(hero?.lead),
    path,
    image: meta?.image,
    fallbackImage,
    keywords: isThreads
      ? [
          'alteration advice',
          'fitting tips',
          'embroidery care',
          'bridal alterations',
          'tailoring Charlottetown',
          'Your Seamstress',
        ]
      : [page.title, 'Charlottetown', 'Prince Edward Island', 'Canada'],
    rss: isThreads,
  });
}

export default async function CatchAllPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const cmsPage = await getCmsPage(slug.join('/'));
  const page = cmsPage ?? (slug.length === 1 && slug[0] === 'sitemap' ? SITEMAP_FALLBACK_PAGE : null);
  if (!page) return <DetailPage slug={slug} draft={false} />;
  return <CmsPageLayout page={page} isHome={slug.length === 0} draft={false} />;
}
