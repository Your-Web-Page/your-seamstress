import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { PageHeader } from '@/components/PageHeader';
import { UnsubscribeForm } from '@/components/UnsubscribeForm';
import { breadcrumbNode, webPageNode } from '@/lib/schema';

const path = '/unsubscribe';
const title = 'Unsubscribe';
const description = 'Unsubscribe from Threads emails.';
const crumbs = [{ label: 'Home', href: '/' }, { label: title }];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  robots: { index: false, follow: false },
  openGraph: { title, description, url: path },
  twitter: { title, description },
};

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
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
        label="Threads"
        title={title}
        lead="Confirm below to stop receiving Threads emails."
      />
      <UnsubscribeForm token={typeof token === 'string' ? token : ''} />
    </>
  );
}
