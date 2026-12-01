/** Public index for the site-owned Press collection. */
import Link from 'next/link';
import type { Metadata } from 'next';
import { getSiteCollectionDocuments } from '@your-web-page/yourweb-core/lib/cms/site-collections';
import { PageHeader } from '@/components/layout/PageHeader';
import { Reveal } from '@/components/layout/Reveal';

// Site collections do not have core's CMS cache hooks yet, so keep the index
// dynamic rather than serving a stale list until the next deployment.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Press',
  description: 'Interviews, features and mentions of Your Seamstress.',
  alternates: { canonical: '/press' },
};

export default async function PressPage() {
  const mentions = await getSiteCollectionDocuments<{
    id: string | number;
    outlet?: string;
    publishedOn?: string;
    slug?: string;
    summary?: string;
    title?: string;
  }>({
    collection: 'press',
    pagination: false,
    sort: 'sortOrder',
  });

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Press' }]}
        label="Press"
        lead="Interviews, features and mentions of the studio."
        title="In print"
      />
      <section className="theme-band-wine relative overflow-x-clip border-b border-border py-8 md:py-10 lg:py-14">
        <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
          {mentions.length ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {mentions.map((mention) => (
                <Reveal className="h-full" key={mention.id}>
                  <Link
                    className="flex h-full flex-col gap-3 border border-border bg-card p-6 transition-colors hover:border-primary md:p-8"
                    href={`/press/${mention.slug ?? ''}`}
                  >
                    <span className="font-mono text-label font-medium uppercase leading-5 tracking-[0.14em] text-primary-strong">
                      {mention.outlet || 'Press'}
                    </span>
                    <h2 className="font-heading text-[clamp(1.6rem,3vw,2.4rem)] font-medium leading-[1.05] tracking-tight">
                      {mention.title}
                    </h2>
                    {mention.summary ? (
                      <p className="text-base leading-[1.7] text-muted-foreground">
                        {mention.summary}
                      </p>
                    ) : null}
                    {mention.publishedOn ? (
                      <time
                        className="mt-auto font-mono text-label uppercase tracking-[0.08em] text-muted-foreground"
                        dateTime={mention.publishedOn}
                      >
                        {new Date(mention.publishedOn).toLocaleDateString('en-CA', {
                          day: 'numeric',
                          month: 'long',
                          timeZone: 'UTC',
                          year: 'numeric',
                        })}
                      </time>
                    ) : null}
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="max-w-[58ch] text-base leading-[1.7] text-muted-foreground">
              Press mentions will appear here when they are added in the CMS.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
