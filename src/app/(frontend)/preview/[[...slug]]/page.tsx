/** Module for page (app/(frontend)/preview/[[...slug]]/page.tsx). */
import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { PreviewLivePreview } from '@/components/preview/PreviewLivePreview';
import { getPreviewUser } from '@your-web-page/yourweb-core/lib/preview/preview-auth';
import { toPreviewPath, toPublicPath } from '@your-web-page/yourweb-core/lib/preview/preview-paths';
import { VisualEditing } from '@your-web-page/yourweb-core/visual-editor';
import { CmsPageLayout } from '@/components/pages/CmsPageLayout';
import { DetailPage } from '@/components/pages/DetailPage';
import { resolvePageContent } from '@your-web-page/yourweb-core/lib/cms/resolve-page';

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

  const { page, isHome, section } = await resolvePageContent(slug, true);

  return (
    <>
      {page ? (
        <CmsPageLayout page={page} isHome={isHome} section={section} draft />
      ) : (
        <DetailPage slug={slug} draft />
      )}
      <PreviewLivePreview />
      <VisualEditing />
    </>
  );
}
