import { JsonLd } from '@/components/JsonLd';
import { NewsletterBrowser } from '@/components/NewsletterBrowser';
import { NewsletterForm } from '@/components/NewsletterForm';
import { PageHeader } from '@/components/PageHeader';
import { getCmsNewsletterCategories, getCmsNewsletters, getCmsPage, getCmsSettings } from '@/lib/cms';
import { breadcrumbNode, itemListNode, webPageNode } from '@/lib/schema';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 300;

export async function generateMetadata() {
  const [page, settings] = await Promise.all([getCmsPage('newsletters'), getCmsSettings()]);
  const hero = page?.layout?.find((block: { blockType?: string }) => block.blockType === 'hero');
  return buildPageMetadata({
    title: page?.meta?.title || page?.title || 'The Thread',
    brand: settings?.brand,
    description: page?.meta?.description || hero?.lead || 'The Thread — notes on fittings, alterations, embroidery and care from Your Seamstress.',
    path: '/newsletters',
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

export default async function NewslettersPage() {
  const [newsletter, categories, page, settings] = await Promise.all([
    getCmsNewsletters(),
    getCmsNewsletterCategories(),
    getCmsPage('newsletters'),
    getCmsSettings(),
  ]);
  const hero = Array.isArray(page?.layout)
    ? page.layout.find((block: { blockType?: string }) => block.blockType === 'hero')
    : undefined;
  const title = hero?.title || page?.title || 'The Thread';
  const description =
    hero?.lead || 'Notes from the workroom on fittings, alterations, embroidery and care.';

  return (
    <>
      <JsonLd
        nodes={[
          webPageNode({ path: '/newsletters', title, description, type: 'CollectionPage', breadcrumb: true }),
          breadcrumbNode([{ label: 'Home', href: '/' }, { label: 'The Thread' }], '/newsletters'),
          itemListNode({
            name: `${settings?.brand || 'Your Seamstress'} — The Thread`,
            items: newsletter.map((entry) => ({ title: entry.title, slug: entry.slug, date: entry.isoDate })),
            path: '/newsletters',
          }),
        ]}
      />
      <PageHeader label={hero?.eyebrow || 'The Thread'} title={title} lead={hero?.lead || 'Read the latest from The Thread and get each issue by email.'} />
      <section className="theme-band-deep border-b border-border py-8 md:py-16">
        <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
          <NewsletterForm />
          <NewsletterBrowser newsletter={newsletter} categoryOptions={categories.map((category) => category.title)} />
        </div>
      </section>
    </>
  );
}
