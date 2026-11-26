import type { Metadata } from 'next';
import { PageHeader } from '@/components/PageHeader';
import { UnsubscribeForm } from '@/components/UnsubscribeForm';

export const metadata: Metadata = {
  title: 'Unsubscribe',
  description: 'Unsubscribe from The Thread emails.',
  alternates: { canonical: '/unsubscribe' },
  robots: { index: false, follow: false },
  openGraph: { title: 'Unsubscribe', description: 'Unsubscribe from The Thread emails.', url: '/unsubscribe' },
  twitter: { title: 'Unsubscribe', description: 'Unsubscribe from The Thread emails.' },
};

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <><PageHeader label="The Thread" title="Unsubscribe" lead="Confirm below to stop receiving The Thread emails." /><UnsubscribeForm token={typeof token === 'string' ? token : ''} /></>;
}
