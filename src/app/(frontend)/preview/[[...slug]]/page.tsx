import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { PreviewLivePreview } from '@/components/PreviewLivePreview';
import { getCmsPage, getCmsSettings } from '@/lib/cms';
import { contentRoutes, pageLookupSlug } from '@/lib/content-routes';
import { getPreviewUser } from '@/lib/preview-auth';
import { toPreviewPath, toPublicPath } from '@/lib/preview-paths';
import { CmsPageLayout } from '../../[[...slug]]/CmsPageLayout';
import { DetailPage } from '../../[[...slug]]/DetailPage';

/**
 * Draft preview has to read cookies on every request, so it lives on its own
 * route. The public pages stay fully static and cacheable.
 */

export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug = [] } = await params;

  if (!(await getPreviewUser())) {
    return {
      title: 'Preview',
      robots: { index: false, follow: false },
    };
  }

  const settings = await getCmsSettings(true);
  const routes = contentRoutes(settings);
  const pageSlug = pageLookupSlug(slug, routes);
  const page = pageSlug ? await getCmsPage(pageSlug.join('/'), true) : null;
  return {
    title: page?.title || 'Preview',
    robots: { index: false, follow: false },
  };
}

export default async function PreviewPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const publicPath = toPublicPath(slug.length ? `/${slug.join('/')}` : '/');
  const previewPath = toPreviewPath(publicPath);

  if (!(await getPreviewUser())) {
    redirect(`/admin/login?redirect=${encodeURIComponent(previewPath)}`);
  }

  const { isEnabled: draft } = await draftMode();

  if (!draft) redirect(publicPath);

  const settings = await getCmsSettings(true);
  const routes = contentRoutes(settings);
  const pageSlug = pageLookupSlug(slug, routes);
  const page = pageSlug ? await getCmsPage(pageSlug.join('/'), true) : null;

  return (
    <>
      {page ? (
        <CmsPageLayout page={page} isHome={slug.length === 0} draft />
      ) : (
        <DetailPage slug={slug} draft />
      )}
      <PreviewLivePreview />
    </>
  );
}
