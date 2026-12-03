/** Module for page (app/(preview)/preview/[[...slug]]/page.tsx). */
import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { PayloadLivePreview } from '@/components/preview/PayloadLivePreview';
import { PreviewEditing } from '@/components/preview/PreviewEditing';
import { getPreviewUser } from '@your-web-page/yourweb-core/lib/preview/preview-auth';
import { toPreviewPath, toPublicPath } from '@your-web-page/yourweb-core/lib/preview/preview-paths';
import { CmsPageLayout } from '@/components/pages/CmsPageLayout';
import { DetailPage } from '@/components/pages/DetailPage';
import { resolvePageContent } from '@your-web-page/yourweb-core/lib/cms/resolve-page';
import {
  getCmsPostBySlug,
  getCmsProjectBySlug,
  getCmsServiceBySlug,
  getCmsSettings,
} from '@your-web-page/yourweb-core/lib/cms';
import {
  contentRoutes,
  sectionForSegment,
} from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { SECTION_PAGE_GLOBALS } from '@/globals/SectionPages';
import { isVisualEditingEnabled } from '@/lib/visual-editor-settings';

/** Resolve the collection document behind a detail-page preview. */
async function resolvePreviewDetail(slug: string[], draft: boolean) {
  if (slug.length !== 2) return null;
  const routes = contentRoutes(await getCmsSettings(draft));
  const section = sectionForSegment(slug[0], routes);
  if (section === 'posts') {
    const item = await getCmsPostBySlug(slug[1], draft);
    return item ? { collection: 'posts', id: item.id, title: item.title } : null;
  }
  if (section === 'projects') {
    const item = await getCmsProjectBySlug(slug[1], draft);
    return item ? { collection: 'projects', id: item.id, title: item.title } : null;
  }
  if (section === 'services') {
    const item = await getCmsServiceBySlug(slug[1], draft);
    return item ? { collection: 'services', id: item.id, title: item.title } : null;
  }
  return null;
}

/**
 * Draft preview has to read cookies on every request, so it lives on its own
 * route. The public pages stay fully static and cacheable.
 */

export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug = [] } = await params;

  if (!(await getPreviewUser())) {
    return { title: 'Preview', robots: { index: false, follow: false } };
  }

  const { page } = await resolvePageContent(slug, true);
  return {
    title: page?.title || 'Preview',
    robots: { index: false, follow: false },
  };
}

/** PreviewPage. */
export default async function PreviewPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const publicPath = toPublicPath(slug.length ? `/${slug.join('/')}` : '/');
  const previewPath = toPreviewPath(publicPath);

  if (!(await getPreviewUser())) {
    redirect(`/admin/login?redirect=${encodeURIComponent(previewPath)}`);
  }

  const { isEnabled: draft } = await draftMode();
  if (!draft) redirect(publicPath);

  const [{ page, isHome, section }, visualEditingEnabled] = await Promise.all([
    resolvePageContent(slug, true),
    isVisualEditingEnabled(),
  ]);
  const detail = page || !visualEditingEnabled ? null : await resolvePreviewDetail(slug, true);
  // The standalone preview hosts the document's admin editor in an iframe so
  // click-to-edit works even when the page is not inside the admin panel.
  const sectionGlobal = section
    ? (SECTION_PAGE_GLOBALS as Record<string, string>)[section]
    : undefined;
  const adminUrl = !visualEditingEnabled
    ? undefined
    : detail
      ? `/admin/collections/${detail.collection}/${detail.id}`
      : sectionGlobal
        ? `/admin/globals/${sectionGlobal}`
        : page?.id
          ? `/admin/collections/pages/${page.id}`
          : undefined;

  return (
    <>
      {page ? (
        <CmsPageLayout page={page} isHome={isHome} section={section} draft />
      ) : (
        <DetailPage slug={slug} draft />
      )}
      <PayloadLivePreview />
      <PreviewEditing
        adminUrl={adminUrl}
        documentTitle={detail?.title ?? page?.title}
        enabled={visualEditingEnabled}
      />
    </>
  );
}
