/** Module for page (app/(frontend)/unsubscribe/page.tsx). */
import type { Metadata } from 'next';
import { JsonLd } from '@/components/content/JsonLd';
import { PageHeader } from '@/components/layout/PageHeader';
import { UnsubscribeForm } from '@/components/forms/UnsubscribeForm';
import { breadcrumbNode, webPageNode } from '@your-web-page/yourweb-core/lib/schema';
import { getCmsSettings } from '@your-web-page/yourweb-core/lib/cms';
import { contentRoutes } from '@your-web-page/yourweb-core/lib/routing/content-routes';

const path = '/unsubscribe';
const title = 'Unsubscribe';
const crumbs = [{ label: 'Home', href: '/' }, { label: title }];

/** unsubscribeCopy. */
async function unsubscribeCopy() {
  const routes = contentRoutes(await getCmsSettings());
  return {
    label: routes.posts.label,
    description: `Unsubscribe from ${routes.posts.label} emails.`,
  };
}

/** generateMetadata. */
export async function generateMetadata(): Promise<Metadata> {
  const { description } = await unsubscribeCopy();
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: { index: false, follow: false },
    openGraph: { title, description, url: path },
    twitter: { title, description },
  };
}

/** UnsubscribePage. */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const { label, description } = await unsubscribeCopy();
  return (
    <>
      <JsonLd
        nodes={[
          webPageNode({ path, title, description, breadcrumb: true }),
          breadcrumbNode(crumbs, path),
        ]}
      />
      <PageHeader
        breadcrumbs={crumbs}
        label={label}
        title={title}
        lead={`Confirm below to stop receiving ${label} emails.`}
      />
      <UnsubscribeForm token={typeof token === 'string' ? token : ''} />
    </>
  );
}
