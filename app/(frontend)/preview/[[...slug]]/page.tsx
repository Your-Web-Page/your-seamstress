import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { PreviewLivePreview } from '@/components/PreviewLivePreview';
import { getCmsPage } from '@/lib/cms';
import { pageFallback } from '@/lib/page-fallbacks';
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

  const page = (await getCmsPage(slug.join('/'), true)) ?? pageFallback(slug);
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

  const page = (await getCmsPage(slug.join('/'), true)) ?? pageFallback(slug);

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
