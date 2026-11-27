import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { PageHeader } from '@/components/PageHeader';
import { Card } from '@/components/ui/card';
import { getCmsPages, getCmsProjects, getCmsServices, getCmsThreads } from '@/lib/cms';
import { breadcrumbNode, webPageNode } from '@/lib/schema';
import { buildPageMetadata } from '@/lib/seo';
import { COMPANY } from '@/data/company';

const path = '/sitemap';
const title = 'Sitemap';
const description =
  'A visual sitemap of Your Seamstress: every page, service, gallery piece and Threads note in one place.';

export const revalidate = false;

export const metadata: Metadata = buildPageMetadata({
  title,
  brand: COMPANY.brand,
  description,
  path,
  keywords: ['sitemap', 'Your Seamstress pages', 'tailoring site index Charlottetown'],
});

type GroupLink = {
  href: string;
  label: string;
  note?: string;
};

function LinkGroup({ index, title: groupTitle, links }: { index: string; title: string; links: GroupLink[] }) {
  if (!links.length) return null;

  return (
    <Card className="h-full gap-0 overflow-hidden py-0">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-baseline gap-3">
          <span className="font-mono text-label font-semibold tracking-[0.08em] text-primary-strong">{index}</span>
          <h2 className="min-w-0 break-words font-heading text-[clamp(1.35rem,2vw,1.7rem)] font-medium leading-tight tracking-tight">
            {groupTitle}
          </h2>
        </div>
        <span className="shrink-0 font-mono text-label font-medium uppercase tracking-[0.08em] text-muted-foreground">
          {links.length}
        </span>
      </div>
      <ul className="m-0 list-none p-0">
        {links.map((link) => (
          <li className="border-t border-border/60 first:border-t-0" key={`${link.href}-${link.label}`}>
            <Link
              className="group flex items-center justify-between gap-4 px-5 py-3 no-underline transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-6"
              href={link.href}
            >
              <span className="min-w-0">
                <span className="block break-words text-copy font-medium text-foreground transition-colors group-hover:text-primary-strong">
                  {link.label}
                </span>
                {link.note ? (
                  <span className="mt-0.5 block font-mono text-label font-medium uppercase tracking-[0.06em] text-muted-foreground">
                    {link.note}
                  </span>
                ) : null}
              </span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong"
              />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default async function SitemapPage() {
  const [pages, services, projects, threads] = await Promise.all([
    getCmsPages(),
    getCmsServices(),
    getCmsProjects(),
    getCmsThreads(),
  ]);

  const pageLinks: GroupLink[] = [{ href: '/', label: 'Home' }];
  const seenPages = new Set(pageLinks.map((link) => link.href));

  for (const page of pages as any[]) {
    const slug = typeof page.slug === 'string' ? page.slug.trim() : '';
    if (!slug || slug === 'home' || slug === 'privacy' || slug === 'terms' || slug === 'accessibility') continue;
    const href = slug === 'newsletters' ? '/threads' : `/${slug}`;
    if (seenPages.has(href)) continue;
    seenPages.add(href);
    pageLinks.push({ href, label: String(page.title || slug) });
  }

  const serviceLinks: GroupLink[] = services.map((service) => ({
    href: `/services/${service.slug}`,
    label: service.title,
  }));
  const galleryLinks: GroupLink[] = projects.map((project) => ({
    href: `/our-work/${project.slug}`,
    label: project.title,
  }));
  const threadLinks: GroupLink[] = threads.map((entry) => ({
    href: `/threads/${entry.slug}`,
    label: entry.title,
    note: entry.publishDate || undefined,
  }));
  const informationLinks: GroupLink[] = [
    { href: '/accessibility', label: 'Accessibility' },
    { href: '/privacy', label: 'Privacy policy' },
    { href: '/terms', label: 'Terms of service' },
  ];

  return (
    <>
      <JsonLd
        nodes={[
          webPageNode({ path, title, description, type: 'CollectionPage', breadcrumb: true }),
          breadcrumbNode([{ label: 'Home', href: '/' }, { label: title }], path),
        ]}
      />
      <PageHeader
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: title }]}
        label={title}
        lead="A visual index of the shop website: pages, services, gallery pieces and notes from the workroom."
        title="Every page, in one place."
      />
      <section className="theme-band-deep relative overflow-x-clip border-b border-border py-10 md:py-14 lg:py-20">
        <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
          <div className="grid gap-5 md:grid-cols-2">
            <LinkGroup index="01" links={pageLinks} title="Pages" />
            <LinkGroup index="02" links={serviceLinks} title="Services" />
            <LinkGroup index="03" links={galleryLinks} title="Gallery" />
            <LinkGroup index="04" links={threadLinks} title="Threads" />
            <LinkGroup index="05" links={informationLinks} title="Site information" />
          </div>
          <p className="mt-8 text-copy leading-relaxed text-muted-foreground">
            Looking for the machine-readable index?{' '}
            <a
              className="font-medium text-primary-strong underline underline-offset-4 transition-colors hover:text-primary"
              href="/sitemap.xml"
            >
              Open the XML sitemap
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
