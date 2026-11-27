import { JsonLd } from '@/components/JsonLd';
import { ThreadBrowser } from '@/components/ThreadBrowser';
import { ThreadForm } from '@/components/ThreadForm';
import { PageHeader } from '@/components/PageHeader';
import { getCmsThreadCategories, getCmsThreads, getCmsPage, getCmsSettings } from '@/lib/cms';
import { normalizeThreadCopy } from '@/lib/links';
import { breadcrumbNode, itemListNode, webPageNode } from '@/lib/schema';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = false;

const crumbs = [{ label: 'Home', href: '/' }, { label: 'Threads' }];

async function getThreadListingPage() {
  return (await getCmsPage('threads')) ?? (await getCmsPage('newsletters'));
}

export async function generateMetadata() {
  const [page, settings] = await Promise.all([getThreadListingPage(), getCmsSettings()]);
  const hero = page?.layout?.find((block: { blockType?: string }) => block.blockType === 'hero');
  return buildPageMetadata({
    title:
      normalizeThreadCopy(page?.meta?.title || settings?.meta?.title || page?.title) ||
      'Threads',
    brand: settings?.brand,
    description:
      normalizeThreadCopy(
        page?.meta?.description || settings?.meta?.description || hero?.lead,
      ) ||
      'Threads: notes on fittings, alterations, embroidery and care from Your Seamstress.',
    path: '/threads',
    image: page?.meta?.image,
    fallbackImage: settings?.meta?.image,
    keywords: [
      'alteration advice',
      'fitting tips',
      'embroidery care',
      'bridal alterations',
      'tailoring Charlottetown',
      'Your Seamstress',
    ],
    rss: true,
  });
}

export default async function ThreadsPage() {
  const [threads, categories, page, settings] = await Promise.all([
    getCmsThreads(),
    getCmsThreadCategories(),
    getThreadListingPage(),
    getCmsSettings(),
  ]);
  const hero = Array.isArray(page?.layout)
    ? page.layout.find((block: { blockType?: string }) => block.blockType === 'hero')
    : undefined;
  const title = normalizeThreadCopy(hero?.title || page?.title) || 'Threads';
  const description =
    normalizeThreadCopy(hero?.lead) ||
    'Notes from the shop on fittings, alterations, embroidery and care.';

  return (
    <>
      <JsonLd
        nodes={[
          webPageNode({ path: '/threads', title, description, type: 'CollectionPage', breadcrumb: true }),
          breadcrumbNode(crumbs, '/threads'),
          itemListNode({
            name: `${settings?.brand || 'Your Seamstress'} | Threads`,
            items: threads.map((entry) => ({ title: entry.title, slug: entry.slug, date: entry.isoDate })),
            path: '/threads',
          }),
        ]}
      />
      <PageHeader
        breadcrumbs={crumbs}
        label={normalizeThreadCopy(hero?.eyebrow) || 'Threads'}
        title={title}
        lead={normalizeThreadCopy(hero?.lead) || 'Read the latest from Threads and get each issue by email.'}
      />
      <section className="theme-band-deep border-b border-border py-8 md:py-16">
        <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
          <ThreadForm />
          <ThreadBrowser threads={threads} categoryOptions={categories.map((category) => category.title)} />
        </div>
      </section>
    </>
  );
}
