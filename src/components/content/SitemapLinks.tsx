/** Dynamic sitemap index component built from published CMS pages, services, projects, and posts. */

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { TextLink } from '@/components/content/TextLink';
import { Card } from '@/components/ui/card';
import { getCmsPages, getCmsProjects, getCmsServices, getCmsSettings, getCmsPosts } from '@your-web-page/yourweb-core/lib/cms';
import {
  contentRoutes,
  contentSectionKeys,
  newsSitemapPath,
  publicPagePath,
  sectionPath,
  sectionSitemapPath,
} from '@your-web-page/yourweb-core/lib/routing/content-routes';

/** GroupLink type. */
type GroupLink = {
  href: string;
  label: string;
  note?: string;
};

/** LinkGroup. */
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
  showXmlLink,
}: {
  draft?: boolean;
  showXmlLink: boolean;
}) {
  const [pages, services, projects, posts, settings] = await Promise.all([
    getCmsPages(draft),
    getCmsServices(draft),
    getCmsProjects(draft),
    getCmsPosts(draft),
    getCmsSettings(draft),
  ]);
  const routes = contentRoutes(settings);
  const servicesRoute = routes.services;
  const projectsRoute = routes.projects;
  const postsRoute = routes.posts;
  const newsSitemap = newsSitemapPath(routes);

  const pageLinks: GroupLink[] = [{ href: '/', label: 'Home' }];
  const seenPages = new Set(pageLinks.map((link) => link.href));

  // Section landing pages are globals; their labels and URLs come from Settings.
  for (const section of contentSectionKeys()) {
    const route = routes[section];
    if (!route || route.enabled === false) continue;
    const href = sectionPath(section, routes);
    if (seenPages.has(href)) continue;
    seenPages.add(href);
    pageLinks.push({ href, label: route.label });
  }

  for (const page of pages as any[]) {
    const slug = typeof page.slug === 'string' ? page.slug.trim() : '';
    if (!slug || slug === 'home' || slug === 'sitemap' || slug === 'privacy' || slug === 'terms' || slug === 'accessibility') continue;
    const href = publicPagePath(slug);
    if (seenPages.has(href)) continue;
    seenPages.add(href);
    pageLinks.push({
      href,
      label: String(page.title || slug),
    });
  }

  const serviceLinks: GroupLink[] = !servicesRoute || servicesRoute.enabled === false
    ? []
    : services.map((service) => ({
        href: sectionPath('services', routes, service.slug),
        label: service.title,
      }));
  const projectLinks: GroupLink[] = !projectsRoute || projectsRoute.enabled === false
    ? []
    : projects.map((project) => ({
        href: sectionPath('projects', routes, project.slug),
        label: project.title,
      }));
  const postLinks: GroupLink[] = !postsRoute || postsRoute.enabled === false
    ? []
    : posts.map((entry) => ({
        href: sectionPath('posts', routes, entry.slug),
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
        <LinkGroup index="02" links={serviceLinks} title={servicesRoute?.label ?? 'Services'} />
        <LinkGroup index="03" links={projectLinks} title={projectsRoute?.label ?? 'Projects'} />
        {postsRoute && postsRoute.enabled !== false ? (
          <LinkGroup index="04" links={postLinks} title={postsRoute.label} />
        ) : null}
        <LinkGroup index="05" links={informationLinks} title="Site information" />
      </div>
      {showXmlLink ? (
        <p className="mt-8 text-copy leading-relaxed text-muted-foreground">
          Looking for the machine-readable index?{' '}
          <TextLink href="/sitemap.xml">Open the full XML sitemap</TextLink>
          {postsRoute && postsRoute.enabled !== false && newsSitemap ? (
            <>
              {', the '}
              <TextLink href={sectionSitemapPath('posts', routes)}>
                {postsRoute.label} sitemap
              </TextLink>
              {', or the '}
              <TextLink href={newsSitemap}>{postsRoute.label} news sitemap</TextLink>
            </>
          ) : null}
          .
        </p>
      ) : null}
    </>
  );
}
