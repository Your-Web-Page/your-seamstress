/** Module for page (app/(frontend)/[[...slug]]/page.tsx). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCmsPages, getCmsProjectBySlug, getCmsProjects, getCmsPostBySlug, getCmsPosts, getCmsSettings, getCmsServiceBySlug, getCmsServices } from '@your-web-page/yourweb-core/lib/cms';
import {
  contentRoutes,
  sectionForSegment,
  sectionPath,
} from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { getSiteRuntime } from '@your-web-page/yourweb-core';
import { lexicalToPlainText } from '@your-web-page/yourweb-core/lib/lexical/text';
import { getPostPublishedDate } from '@your-web-page/yourweb-core/lib/seo/news-feed';
import { buildPageMetadata } from '@your-web-page/yourweb-core/lib/seo/seo';
import { CmsPageLayout } from '@/components/pages/CmsPageLayout';
import { DetailPage } from '@/components/pages/DetailPage';
import { resolvePageContent } from '@your-web-page/yourweb-core/lib/cms/resolve-page';

/** Public pages are prerendered and stay cached until a CMS edit or a new
 * deployment invalidates them. Draft previews live under /preview instead. */
export const revalidate = false;

/** configuredKeywords. */
function configuredKeywords(settings: any): string[] {
  return Array.isArray(settings?.keywords)
    ? settings.keywords.flatMap((entry: { keyword?: unknown }) => {
        const keyword = typeof entry?.keyword === 'string' ? entry.keyword.trim() : '';
        return keyword ? [keyword] : [];
      })
    : [];
}

/** locationKeywords. */
function locationKeywords(settings: any): string[] {
  return [settings?.location?.city, settings?.location?.province, settings?.location?.country]
    .flatMap((value) => (typeof value === 'string' && value.trim() ? [value.trim()] : []));
}

/**
 * Pre-render every CMS page, service detail, project detail, and posts detail
 * as static HTML at build time. Next.js caches them until the CMS hooks
 * revalidate the relevant cache tags and paths in cms-cache.ts.
 */
export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  try {
    const [pages, services, projects, posts, settings] = await Promise.all([
      getCmsPages(),
      getCmsServices(),
      getCmsProjects(),
      getCmsPosts(),
      getCmsSettings(),
    ]);
    const routes = contentRoutes(settings);

    const params: { slug: string[] }[] = [
      { slug: [] },
    ];

    for (const page of pages) {
      const s = String((page as { slug?: unknown }).slug ?? '');
      if (!s || s === 'home') continue;
      params.push({ slug: s.split('/') });
    }

    // Every declared group's landing page is a global rendered at the slug in
    // Settings, so its param comes from the runtime declaration.
    for (const group of getSiteRuntime().groups) {
      const route = routes[group.key];
      if (route && route.enabled !== false) params.push({ slug: [route.slug] });
    }

    for (const service of routes.services.enabled === false ? [] : services) {
      params.push({ slug: [routes.services.slug, service.slug] });
    }

    for (const project of routes.projects.enabled === false ? [] : projects) {
      params.push({ slug: [routes.projects.slug, project.slug] });
    }

    for (const entry of routes.posts.enabled === false ? [] : posts) {
      params.push({ slug: [routes.posts.slug, entry.slug] });
    }

    return params;
  } catch {
    // During local dev without a DB, fall back to dynamic rendering
    return [];
  }
}

/** generateMetadata. */
export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug = [] } = await params;
  const { page, section, routes, settings } = await resolvePageContent(slug, false);
  const requestedSection = slug.length ? sectionForSegment(slug[0], routes) : null;
  if (requestedSection && routes[requestedSection].enabled === false) return {};
  const settingsMeta = settings?.meta;
  const fallbackImage = settingsMeta?.image;
  if (!page && slug.length === 2) {
    const section = sectionForSegment(slug[0], routes);
    if (section === 'services') {
      const service = await getCmsServiceBySlug(slug[1]);
      if (service) return buildPageMetadata({
        title: service.meta?.title || settingsMeta?.title || service.title,
        brand: settings?.seoName,
        description: service.meta?.description || settingsMeta?.description || service.short,
        path: sectionPath('services', routes, service.slug),
        image: service.meta?.image,
        fallbackImage,
        keywords: [service.title, ...configuredKeywords(settings), ...locationKeywords(settings)],
      });
    }
    if (section === 'projects') {
      const project = await getCmsProjectBySlug(slug[1]);
      if (project) return buildPageMetadata({
        title: project.meta?.title || settingsMeta?.title || project.title,
        brand: settings?.seoName,
        description: project.meta?.description || settingsMeta?.description || project.summary,
        path: sectionPath('projects', routes, project.slug),
        image: project.meta?.image,
        fallbackImage,
        keywords: [project.title, project.type, ...project.tags, ...configuredKeywords(settings), ...locationKeywords(settings)],
      });
    }
    if (section === 'posts') {
      const entry = await getCmsPostBySlug(slug[1]);
      if (entry) return buildPageMetadata({
        title: entry.meta?.title || settingsMeta?.title || entry.title,
        brand: settings?.seoName,
        description: entry.meta?.description || settingsMeta?.description || entry.excerpt,
        path: sectionPath('posts', routes, entry.slug),
        image: entry.meta?.image,
        fallbackImage,
        type: 'article',
        keywords: [...entry.tags, ...configuredKeywords(settings)],
        authors: entry.author?.name
          ? [entry.author.name]
          : settings?.seoName
            ? [settings.seoName]
            : undefined,
        publishedTime: entry.isoDate
          ? getPostPublishedDate(entry.isoDate)?.toISOString()
          : undefined,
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
  const pageSection = section;
  const path = pageSection
    ? sectionPath(pageSection, routes)
    : slug.length
      ? `/${slug.join('/')}`
      : '/';
  const isPosts = pageSection === 'posts';
  return buildPageMetadata({
    title: meta?.title || settingsMeta?.title || page.title,
    brand: settings?.seoName,
    description: meta?.description || settingsMeta?.description || lexicalToPlainText(hero?.lead),
    path,
    image: meta?.image || (hero?.image && typeof hero.image === 'object' ? (hero.image as { url?: string | null; sizes?: { og?: { url?: string | null } } }) : undefined),
    fallbackImage,
    keywords: isPosts
      ? [...configuredKeywords(settings), ...locationKeywords(settings)]
      : [page.title, ...configuredKeywords(settings), ...locationKeywords(settings)],
    rss: isPosts,
  });
}

/** CatchAllPage. */
export default async function CatchAllPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const { page, isHome, routes, section } = await resolvePageContent(slug, false);

  // A section switched off in Settings has no public pages, even though its
  // content and route values are kept for when it is switched back on.
  const requestedSection = slug.length ? sectionForSegment(slug[0], routes) : null;
  if (requestedSection && routes[requestedSection].enabled === false) notFound();

  if (!page) return <DetailPage slug={slug} draft={false} />;

  return <CmsPageLayout page={page} isHome={isHome} section={section} draft={false} />;
}
