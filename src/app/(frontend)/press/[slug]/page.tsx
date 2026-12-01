/** Public detail page for one site-owned Press mention. */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSiteCollectionDocument } from '@your-web-page/yourweb-core/lib/cms/site-collections';
import { LexicalContent } from '@/components/content/LexicalContent';
import { MediaFigure } from '@/components/content/MediaFigure';
import { PageHeader } from '@/components/layout/PageHeader';
import { Reveal } from '@/components/layout/Reveal';
import { Button } from '@/components/ui/button';

// Site collections do not have core's CMS cache hooks yet, so keep detail
// pages dynamic rather than serving stale content after an edit.
export const dynamic = 'force-dynamic';

type PressMention = {
  body?: unknown;
  externalUrl?: string;
  id: string | number;
  image?: unknown;
  outlet?: string;
  publishedOn?: string;
  slug?: string;
  summary?: string;
  title?: string;
};

async function getMention(slug: string): Promise<PressMention | undefined> {
  return getSiteCollectionDocument<PressMention>('press', slug);
}

function formatDate(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return date.toLocaleDateString('en-CA', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  });
}

/** Only render an outbound link when it is an explicit http(s) URL. */
function externalHref(value?: string): string | null {
  return value && /^https?:\/\//i.test(value) ? value : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const mention = await getMention(slug);
  if (!mention) return {};
  return {
    title: mention.title,
    description: mention.summary,
    alternates: { canonical: `/press/${mention.slug ?? slug}` },
  };
}

export default async function PressDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mention = await getMention(slug);
  if (!mention) notFound();

  const href = externalHref(mention.externalUrl);
  const date = formatDate(mention.publishedOn);

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Press', href: '/press' },
          { label: mention.title ?? 'Press mention' },
        ]}
        label={mention.outlet || 'Press'}
        lead={mention.summary}
        title={mention.title ?? 'Press mention'}
      >
        {date ? (
          <p className="mt-4 font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground">
            <time dateTime={mention.publishedOn}>{date}</time>
          </p>
        ) : null}
      </PageHeader>

      {mention.image ? (
        <section className="theme-band-wine relative overflow-x-clip border-b border-border py-8 md:py-10 lg:py-14">
          <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
            <MediaFigure
              alt={mention.title ?? 'Press mention'}
              aspect="full"
              image={mention.image as never}
              priority
              sizes="(min-width: 1360px) 1280px, calc(100vw - 2rem)"
            />
          </div>
        </section>
      ) : null}

      <section className="theme-band-wine relative overflow-x-clip border-b border-border py-8 md:py-10 lg:py-14">
        <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
          <Reveal className="max-w-[68ch] text-base leading-[1.75]">
            <LexicalContent data={mention.body} />
            {href ? (
              <Button asChild className="mt-8" variant="outline">
                <Link href={href} rel="noopener noreferrer" target="_blank">
                  Read the original
                </Link>
              </Button>
            ) : null}
          </Reveal>
        </div>
      </section>
    </>
  );
}
