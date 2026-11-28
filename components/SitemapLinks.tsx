import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { TextLink } from '@/components/TextLink';
import { Card } from '@/components/ui/card';
import { getCmsPages, getCmsProjects, getCmsServices, getCmsThreads } from '@/lib/cms';

type GroupLink = {
  href: string;
  label: string;
  note?: string;
};

function LinkGroup({ index, title, links }: { index: string; title: string; links: GroupLink[] }) {
  if (!links.length) return null;

  return (
    <Card className="h-full gap-0 overflow-hidden py-0">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-baseline gap-3">
          <span className="font-mono text-label font-semibold tracking-[0.08em] text-primary-strong">
            {index}
          </span>
          <h2 className="min-w-0 break-words font-heading text-[clamp(1.35rem,2vw,1.7rem)] font-medium leading-tight tracking-tight">
            {title}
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

/** Builds the sitemap index from published CMS content, so the page stays current. */
export async function SitemapLinks({
  draft = false,
  showXmlLink = true,
}: {
  draft?: boolean;
  showXmlLink?: boolean;
}) {
  const [pages, services, projects, threads] = await Promise.all([
    getCmsPages(draft),
    getCmsServices(draft),
    getCmsProjects(draft),
    getCmsThreads(draft),
  ]);

  const pageLinks: GroupLink[] = [{ href: '/', label: 'Home' }];
  const seenPages = new Set(pageLinks.map((link) => link.href));

  for (const page of pages as any[]) {
    const slug = typeof page.slug === 'string' ? page.slug.trim() : '';
    if (!slug || slug === 'home' || slug === 'sitemap' || slug === 'privacy' || slug === 'terms' || slug === 'accessibility') continue;
    const href = slug === 'newsletters' ? '/threads' : slug === 'our-work' ? '/gallery' : `/${slug}`;
    if (seenPages.has(href)) continue;
    seenPages.add(href);
    pageLinks.push({ href, label: String(page.title || slug) });
  }

  const serviceLinks: GroupLink[] = services.map((service) => ({
    href: `/services/${service.slug}`,
    label: service.title,
  }));
  const galleryLinks: GroupLink[] = projects.map((project) => ({
    href: `/gallery/${project.slug}`,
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
      <div className="grid gap-5 md:grid-cols-2">
        <LinkGroup index="01" links={pageLinks} title="Pages" />
        <LinkGroup index="02" links={serviceLinks} title="Services" />
        <LinkGroup index="03" links={galleryLinks} title="Gallery" />
        <LinkGroup index="04" links={threadLinks} title="Threads" />
        <LinkGroup index="05" links={informationLinks} title="Site information" />
      </div>
      {showXmlLink ? (
        <p className="mt-8 text-copy leading-relaxed text-muted-foreground">
          Looking for the machine-readable index?{' '}
          <TextLink href="/sitemap.xml">Open the XML sitemap</TextLink>.
        </p>
      ) : null}
    </>
  );
}
