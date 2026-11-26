import type { Metadata } from 'next';
import { PageHeader } from '@/components/PageHeader';
import { UnsubscribeForm } from '@/components/UnsubscribeForm';

export const metadata: Metadata = {
  title: 'Unsubscribe',
  description: 'Unsubscribe from Threads emails.',
  alternates: { canonical: '/unsubscribe' },
  robots: { index: false, follow: false },
  openGraph: { title: 'Unsubscribe', description: 'Unsubscribe from Threads emails.', url: '/unsubscribe' },
  twitter: { title: 'Unsubscribe', description: 'Unsubscribe from Threads emails.' },
};

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <><PageHeader label="Threads" title="Unsubscribe" lead="Confirm below to stop receiving Threads emails." /><UnsubscribeForm token={typeof token === 'string' ? token : ''} /></>;
}
