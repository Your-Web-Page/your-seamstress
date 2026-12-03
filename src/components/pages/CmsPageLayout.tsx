/** Module for cms page layout (components/pages/CmsPageLayout.tsx). */
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { ContactMap } from '@/components/maps/ContactMap';
import { CtaBand } from '@/components/content/CtaBand';
import { EmptyState } from '@/components/layout/EmptyState';
import { FactStrip } from '@/components/content/FactStrip';
import { FaqAccordion } from '@/components/content/FaqAccordion';
import { Grid } from '@/components/layout/Grid';
import { JsonLd } from '@/components/content/JsonLd';
import { InlineLexicalContent, LexicalContent } from '@/components/content/LexicalContent';
import { PageHeader } from '@/components/layout/PageHeader';
import { ParkingSection } from '@/components/maps/ParkingSection';
import {
  LazyPayloadForm as PayloadForm,
  LazyPostBrowser as PostBrowser,
  LazyProjectBrowser as ProjectBrowser,
} from '@/components/pages/LazyClientBlocks';
import { PostCard } from '@/components/posts/PostCard';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectShowcase } from '@/components/projects/ProjectShowcase';
import { Reveal } from '@/components/layout/Reveal';
import { ReviewInvite } from '@/components/content/ReviewInvite';
import { ServiceCard } from '@/components/services/ServiceCard';
import { SitemapLinks } from '@/components/content/SitemapLinks';
import { TestimonialsSection } from '@/components/testimonials/TestimonialsSection';
import { ThreadRule } from '@/components/layout/ThreadRule';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  getCmsFaqGroups,
  getCmsPostCategories,
  getCmsPosts,
  getCmsProjects,
  getCmsServices,
  getCmsSettings,
  type FaqGroup,
} from '@your-web-page/yourweb-core/lib/cms';
import {
  contentRoutes,
  publicPagePath,
  sectionPath,
  type ContentRoutes,
  type ContentSectionKey,
} from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { hasLexicalLink, lexicalToPlainText, lexicalValue } from '@your-web-page/yourweb-core/lib/lexical/text';
import { resolveLink, type ResolvedLink } from '@your-web-page/yourweb-core/lib/routing/links';
import { resolveMediaForDisplay, type PayloadMediaObject } from '@your-web-page/yourweb-core/lib/media/media';
import { resolveParkingLocations } from '@your-web-page/yourweb-core/lib/maps/map';
import {
  EditableBlock,
  fieldEditingAttributes,
  type EditableAttributes,
} from '@your-web-page/yourweb-core/visual-editor';
import { breadcrumbNode, faqNode, faqQuestions, itemListNode, webPageNode } from '@your-web-page/yourweb-core/lib/schema';

const EYEBROW_CLASS = 'font-mono text-label font-medium uppercase leading-5 tracking-[0.14em]';
const CONTAINER_CLASS = 'mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11';
const SECTION_CLASS = 'relative overflow-x-clip border-b border-border py-10 md:py-14 lg:py-20';
const PROSE_CLASS =
  "max-w-[68ch] text-base leading-[1.75] [&_h2]:mb-[0.7em] [&_h2]:mt-[2.2em] [&_h2]:font-heading [&_h2]:text-[clamp(1.6rem,2.6vw,2.3rem)] [&_h2]:font-medium [&_h2]:tracking-tight [&_h2:first-child]:mt-0 [&_li]:relative [&_li]:pl-6 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.68em] [&_li]:before:size-[7px] [&_li]:before:bg-primary [&_li]:before:content-[''] [&_ul]:mb-5 [&_ul]:grid [&_ul]:list-none [&_ul]:gap-2.5";

const SECTION_BANDS = [
  'theme-band-wine',
  'theme-band-deep',
  'theme-band-rose',
  'theme-band-thread',
] as const;
const INNER_PAGE_BANDS = ['theme-band-wine', 'theme-band-deep', 'theme-band-rose'] as const;

const OWN_COLLECTION_BY_PATH: Record<string, string> = {
  '/testimonials': 'testimonials',
};

const plain = (value: unknown): string => lexicalToPlainText(value);

/** Mark one field inside a block for the draft-preview editor. */
const fieldAttrs = (draft: boolean, name: string, label?: string): EditableAttributes =>
  draft ? fieldEditingAttributes({ name, label }) : {};

/** The stitched grid is a home-page flourish; inner pages keep the calmer bands. */
const bandFor = (index: number, isHome: boolean) => {
  const bands = isHome ? SECTION_BANDS : INNER_PAGE_BANDS;
  return bands[index % bands.length];
};

/** Render Lexical rich text when present, falling back to plain text. */
function RichCopy({ value, className }: { value: unknown; className?: string }) {
  const content = lexicalValue(value);
  if (content) return <LexicalContent data={content} className={className} />;
  if (!value) return null;
  return <p className={`${className ?? ''} whitespace-pre-line`.trim()}>{plain(value)}</p>;
}

/** Render inline Lexical rich text or plain text inside headings. */
function InlineRichCopy({ value }: { value: unknown }) {
  const content = lexicalValue(value);
  if (content) return <InlineLexicalContent data={content} />;
  return <>{plain(value)}</>;
}

/** Normalize hero fact rows into plain-text items for `FactStrip`. */
function richFacts(facts: unknown) {
  if (!Array.isArray(facts)) return undefined;
  return facts.map((fact) => {
    const row = (fact ?? {}) as { id?: string; text?: unknown };
    return { id: row.id, text: plain(row.text) };
  });
}

/** Standard section shell with theme band background and max-width container. */
function PageSection({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <section className={`${SECTION_CLASS} ${tone}`}>
      <div className={CONTAINER_CLASS}>{children}</div>
    </section>
  );
}

/** Shared eyebrow + heading header with optional right-aligned action button. */
function SectionHeader({
  eyebrow,
  heading,
  action,
  tightTracking = false,
  eyebrowAttributes,
  headingAttributes,
}: {
  eyebrow?: string;
  heading?: string;
  action?: ReactNode;
  tightTracking?: boolean;
  eyebrowAttributes?: EditableAttributes;
  headingAttributes?: EditableAttributes;
}) {
  if (!eyebrow && !heading) return null;
  return (
    <Reveal className={`${action ? 'mb-10' : 'mb-8'} flex flex-wrap items-end justify-between gap-6`}>
      <div>
        {eyebrow ? <span {...eyebrowAttributes} className={EYEBROW_CLASS}>{eyebrow}</span> : null}
        {heading ? (
          <h2
            {...headingAttributes}
            className={`mt-3 break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-tight ${
              tightTracking ? 'tracking-[-0.04em]' : 'tracking-tight'
            } [overflow-wrap:anywhere]`}
          >
            {heading}
          </h2>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </Reveal>
  );
}

/** Primary or secondary hero CTA button. */
function HeroActionButton({
  link,
  variant = 'default',
  withArrow = false,
  attributes,
}: {
  link: ResolvedLink | null | undefined;
  variant?: 'default' | 'outline';
  withArrow?: boolean;
  attributes?: EditableAttributes;
}) {
  if (!link) return null;
  return (
    <Button asChild variant={variant} size="lg">
      <Link
        {...attributes}
        href={link.href}
        target={link.newTab ? '_blank' : undefined}
        rel={link.newTab ? 'noopener noreferrer' : undefined}
      >
        {link.label}
        {withArrow ? <ArrowRight size={15} aria-hidden="true" /> : null}
      </Link>
    </Button>
  );
}

/** SectionViewMore. */
function SectionViewMore({ href, label }: { href: string; label: string }) {
  return (
    <Button asChild variant="outline" size="sm">
      <Link href={href}>
        {label}
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </Button>
  );
}

/** Keep the home FAQ preview varied instead of taking every question from the first group. */
function faqPreviewItems(groups: FaqGroup[], limit: number): FaqGroup['items'] {
  const picked: FaqGroup['items'] = [];
  let index = 0;

  while (picked.length < limit) {
    let added = false;
    for (const group of groups) {
      const item = group.items[index];
      if (item && picked.length < limit) {
        picked.push(item);
        added = true;
      }
    }
    if (!added) break;
    index += 1;
  }

  return picked;
}

/** Read ids from a hasMany relationship whether Payload returned ids or docs. */
function relationshipIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .flatMap((entry) => {
      if (entry === null || entry === undefined) return [];
      if (typeof entry === 'object') {
        const record = entry as Record<string, unknown>;
        if ('relationTo' in record && 'value' in record) {
          const inner = record.value;
          return inner && typeof inner === 'object'
            ? [String((inner as { id?: unknown }).id ?? '')]
            : [String(inner)];
        }
        if ('id' in record) return [String(record.id)];
      }
      return [String(entry)];
    })
    .filter(Boolean);
}

/** Keep the editor's picked order instead of the collection's sort order. */
function selectedInOrder<T>(items: T[], ids: string[], getId: (item: T) => string): T[] {
  if (!ids.length) return [];
  const byId = new Map(items.map((item) => [getId(item), item]));
  return ids.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });
}

/**
 * pageSchemaType.
 * @param path - The path parameter.
 * @param routes - The routes parameter.
 */
function pageSchemaType(
  path: string,
  routes: ContentRoutes,
): 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage' | 'FAQPage' {
  if (path === '/about') return 'AboutPage';
  if (path === '/contact') return 'ContactPage';
  if (path === sectionPath('faqs', routes)) return 'FAQPage';
  if (
    path === sectionPath('services', routes) ||
    path === sectionPath('projects', routes) ||
    path === sectionPath('posts', routes) ||
    path === sectionPath('testimonials', routes)
  ) {
    return 'CollectionPage';
  }
  return 'WebPage';
}

/** Render a CMS-authored page layout with JSON-LD structured data and alternating section bands. */
export async function CmsPageLayout({
  page,
  isHome,
  draft,
  section,
}: {
  page: any;
  isHome: boolean;
  draft: boolean;
  /** Set when this is one of the section landing pages from a global. */
  section?: ContentSectionKey;
}) {
  const settings = await getCmsSettings(draft);
  const routes = contentRoutes(settings);
  const pageSection = section ?? null;
  const layout = Array.isArray(page.layout) ? page.layout : [];
  const pagePath = isHome
    ? '/'
    : pageSection
      ? sectionPath(pageSection, routes)
      : publicPagePath(page.slug);
  const pageTitle = pageSection ? routes[pageSection].label : page.title;
  const pageCrumbs: { label: string; href?: string }[] = isHome
    ? []
    : [{ label: 'Home', href: '/' }, { label: pageTitle }];

  // Listing pages name the collection they exist to show, so an empty
  // collection gets an explanation there but stays silent on the home page.
  const ownCollection = pageSection ?? OWN_COLLECTION_BY_PATH[pagePath] ?? null;

  const hero = layout.find((block: any) => block.blockType === 'hero');
  const description = page?.meta?.description || plain(hero?.lead) || '';
  const faqsEnabled = routes.faqs.enabled !== false;
  const hasFaqs =
    faqsEnabled &&
    layout.some(
      (block: any) => block.blockType === 'cardGrid' && block.source === 'faqs',
    );
  const isFaqPage = pageSection === 'faqs' && faqsEnabled;
  const faqItems =
    hasFaqs || isFaqPage
      ? (await getCmsFaqGroups(draft)).flatMap((group) => group.items)
      : [];

  const collectionItems =
    pageSection === 'services'
      ? (await getCmsServices(draft)).map((item) => ({ title: item.title, slug: item.slug }))
      : pageSection === 'projects'
        ? (await getCmsProjects(draft)).map((item) => ({ title: item.title, slug: item.slug }))
        : pageSection === 'posts'
          ? (await getCmsPosts(draft)).map((item) => ({
              title: item.title,
              slug: item.slug,
              date: item.isoDate,
            }))
          : [];

  const schemaNodes = [
    webPageNode({
      path: pagePath,
      title: pageTitle,
      description,
      type: pageSchemaType(pagePath, routes),
      breadcrumb: !isHome,
      mainEntity: isFaqPage && faqItems.length ? faqQuestions(faqItems) : undefined,
      dateModified: typeof page.updatedAt === 'string' ? page.updatedAt : undefined,
    }),
    ...(isHome ? [] : [breadcrumbNode(pageCrumbs, pagePath)]),
    ...(collectionItems.length
      ? [itemListNode({ name: pageTitle, items: collectionItems, path: pagePath })]
      : []),
    ...(!isFaqPage && faqItems.length ? [faqNode(faqItems, pagePath)] : []),
  ];

  return (
    <>
      <JsonLd nodes={schemaNodes} />
      {layout.map((block: any, index: number) => {
        const key = block.id || index;
        const tone = bandFor(index, isHome);

        switch (block.blockType) {
          case 'hero': {
            const primary = resolveLink(block.primaryLink, '', routes);
            const secondary = resolveLink(block.secondaryLink, '', routes);
            const heroTitle = plain(block.title);
            const heroImage = isHome
              ? resolveMediaForDisplay(block.image as PayloadMediaObject | null | undefined, 'wide')
              : { src: null, alt: '', kind: 'image' as const };

            if (isHome) {
              return (
                <section
                  className="theme-home-hero relative isolate overflow-x-clip border-b border-border"
                  key={key}
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:repeating-linear-gradient(0deg,transparent_0_31px,var(--border)_31px_32px),repeating-linear-gradient(90deg,transparent_0_31px,var(--border)_31px_32px)]"
                    aria-hidden="true"
                  />
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full text-primary/20"
                    fill="none"
                    preserveAspectRatio="none"
                    viewBox="0 0 1440 820"
                  >
                    <path
                      d="M-80 690C190 510 390 790 680 610S1170 330 1520 500"
                      stroke="currentColor"
                      strokeDasharray="11 10"
                      strokeWidth="1.3"
                    />
                    <path
                      d="M1110 -50C970 170 1270 255 1130 465S970 700 1230 770"
                      opacity="0.7"
                      stroke="currentColor"
                      strokeDasharray="3 12"
                      strokeWidth="1"
                    />
                    <circle
                      cx="1178"
                      cy="226"
                      r="166"
                      opacity="0.35"
                      stroke="currentColor"
                      strokeDasharray="8 8"
                      strokeWidth="1"
                    />
                  </svg>
                  <div className="relative mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 sm:py-12 lg:px-11 lg:py-16">
                    <div className="home-hero-panel relative mx-auto max-w-5xl overflow-hidden border border-border/70 px-5 py-10 text-center sm:px-10 sm:py-14 lg:px-16 lg:py-16">
                      <div
                        aria-hidden="true"
                        className="hero-cloth-texture pointer-events-none absolute inset-0"
                      />
                      {heroImage.src ? (
                        <>
                          {heroImage.kind === 'video' ? (
                            <video
                              aria-hidden="true"
                              autoPlay
                              loop
                              muted
                              playsInline
                              preload="metadata"
                              src={heroImage.src}
                              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-multiply dark:opacity-25 dark:mix-blend-soft-light"
                            />
                          ) : (
                            <Image
                              src={heroImage.src}
                              alt=""
                              fill
                              priority
                              sizes="(min-width: 1024px) 1024px, 100vw"
                              className="pointer-events-none object-cover opacity-30 mix-blend-multiply dark:opacity-25 dark:mix-blend-soft-light"
                            />
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklch,var(--hero-cloth)_78%,transparent)_0%,color-mix(in_oklch,var(--hero-cloth)_45%,transparent)_100%)]"
                          />
                        </>
                      ) : null}
                      <div
                        className="home-hero-panel-inset pointer-events-none absolute inset-2 border border-dashed border-primary/25"
                        aria-hidden="true"
                      />
                      <div className="relative">
                        {block.eyebrow ? (
                          <p {...fieldAttrs(draft, 'eyebrow', 'Eyebrow')} className="font-mono text-label font-semibold uppercase leading-5 tracking-[0.16em] text-primary-strong">
                            {plain(block.eyebrow)}
                          </p>
                        ) : null}
                        <h1
                          {...fieldAttrs(draft, 'title', 'Title')}
                          aria-label={heroTitle}
                          className="mt-4 whitespace-nowrap font-script text-[clamp(2.4rem,8.5vw,7rem)] font-normal leading-[0.8] tracking-[-0.01em] text-primary-strong"
                        >
                          <span
                            className="hero-typewriter"
                            style={{ '--hero-typewriter-steps': Math.max(heroTitle.length, 1) } as CSSProperties}
                          >
                            {heroTitle}
                          </span>
                        </h1>
                        {block.highlight ? (
                          <p {...fieldAttrs(draft, 'highlight', 'Highlight')} className="mt-4 font-heading text-[clamp(1.15rem,2.4vw,1.7rem)] italic leading-tight text-foreground">
                            “{plain(block.highlight)}”
                          </p>
                        ) : null}
                        <ThreadRule className="mx-auto my-6 h-3 w-60 text-primary/70" />
                        <div {...fieldAttrs(draft, 'lead', 'Lead')}>
                          <RichCopy
                            value={block.lead}
                            className="mx-auto max-w-[58ch] text-[clamp(1rem,1.45vw,1.15rem)] font-medium leading-[1.75] text-foreground/90"
                          />
                        </div>
                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                          <HeroActionButton
                            link={primary}
                            withArrow
                            attributes={fieldAttrs(draft, 'primaryLink', 'Primary link')}
                          />
                          <HeroActionButton
                            link={secondary}
                            variant="outline"
                            attributes={fieldAttrs(draft, 'secondaryLink', 'Secondary link')}
                          />
                        </div>
                        {settings?.hours ? (
                          <p className="mt-7 font-heading text-[clamp(0.95rem,1.5vw,1.2rem)] font-semibold leading-tight text-foreground">
                            {settings.hours}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <FactStrip
                      facts={richFacts(block.facts)}
                      className="mt-8"
                      attributes={fieldAttrs(draft, 'facts', 'Stats / facts')}
                    />
                  </div>
                </section>
              );
            }

            return (
              <PageHeader
                key={key}
                label={plain(block.eyebrow)}
                title={heroTitle}
                highlight={plain(block.highlight)}
                lead={plain(block.lead)}
                leadContent={lexicalValue(block.lead) ?? undefined}
                breadcrumbs={pageCrumbs}
                facts={richFacts(block.facts)}
                fieldAttributes={{
                  label: fieldAttrs(draft, 'eyebrow', 'Eyebrow'),
                  title: fieldAttrs(draft, 'title', 'Title'),
                  highlight: fieldAttrs(draft, 'highlight', 'Highlight'),
                  lead: fieldAttrs(draft, 'lead', 'Lead'),
                  facts: fieldAttrs(draft, 'facts', 'Stats / facts'),
                }}
                actions={
                  primary || secondary ? (
                    <>
                      <HeroActionButton
                        link={primary}
                        withArrow
                        attributes={fieldAttrs(draft, 'primaryLink', 'Primary link')}
                      />
                      <HeroActionButton
                        link={secondary}
                        variant="outline"
                        attributes={fieldAttrs(draft, 'secondaryLink', 'Secondary link')}
                      />
                    </>
                  ) : undefined
                }
              />
            );
          }

          case 'content':
            return (
              <PageSection key={key} tone={tone}>
                <SectionHeader
                  eyebrow={plain(block.eyebrow)}
                  heading={plain(block.heading)}
                  eyebrowAttributes={fieldAttrs(draft, 'eyebrow', 'Eyebrow')}
                  headingAttributes={fieldAttrs(draft, 'heading', 'Heading')}
                />
                <Reveal>
                  <div {...fieldAttrs(draft, 'content', 'Content')} className={PROSE_CLASS}>
                    <LexicalContent data={block.content} />
                  </div>
                </Reveal>
              </PageSection>
            );

          case 'cta':
            return (
              <CtaBand
                key={key}
                title={plain(block.title)}
                text={plain(block.text)}
                primaryLink={block.primaryLink}
                secondaryLink={block.secondaryLink}
                fieldAttributes={{
                  title: fieldAttrs(draft, 'title', 'Title'),
                  text: fieldAttrs(draft, 'text', 'Text'),
                  primaryLink: fieldAttrs(draft, 'primaryLink', 'Primary link'),
                  secondaryLink: fieldAttrs(draft, 'secondaryLink', 'Secondary link'),
                }}
              />
            );

          case 'testimonials':
            if (routes.testimonials.enabled === false) return null;
            return (
              <div {...fieldAttrs(draft, 'heading', 'Heading')} key={key}>
                <TestimonialsSection
                  draft={draft}
                  showEmpty={ownCollection === 'testimonials'}
                  eyebrow={plain(block.eyebrow)}
                  heading={plain(block.heading)}
                  limit={Number(block.limit)}
                  paginate={ownCollection === 'testimonials'}
                  sectionLabel={routes.testimonials.label}
                />
              </div>
            );

          case 'reviewInvite':
            return (
              <div {...fieldAttrs(draft, 'heading', 'Heading')} key={key}>
                <ReviewInvite block={block} routes={routes} />
              </div>
            );

          case 'cardGrid':
            return (
              <CardGrid
                key={key}
                block={block}
                draft={draft}
                showEmpty={ownCollection === block.source}
                tone={tone}
                isHome={isHome}
                isProjectsIndex={pageSection === 'projects'}
                routes={routes}
              />
            );

          case 'form':
            return <FormBlock key={key} block={block} tone={tone} draft={draft} />;

          case 'posts':
            if (routes.posts.enabled === false) return null;
            return (
              <PostsBlock
                key={key}
                draft={draft}
                hrefBase={sectionPath('posts', routes)}
                label={routes.posts.label}
              />
            );

          case 'sitemap':
            return (
              <PageSection key={key} tone={tone}>
                {block.eyebrow || block.heading || block.notice ? (
                  <Reveal className="mb-10">
                    {block.eyebrow ? (
                      <span {...fieldAttrs(draft, 'eyebrow', 'Eyebrow')} className={EYEBROW_CLASS}>{plain(block.eyebrow)}</span>
                    ) : null}
                    {block.heading ? (
                      <h2 {...fieldAttrs(draft, 'heading', 'Heading')} className="mt-3 break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-tight tracking-tight [overflow-wrap:anywhere]">
                        {plain(block.heading)}
                      </h2>
                    ) : null}
                    {block.notice ? (
                      <div {...fieldAttrs(draft, 'notice', 'Notice')}>
                        <RichCopy
                          value={block.notice}
                          className="mt-4 max-w-[68ch] text-copy leading-relaxed text-muted-foreground"
                        />
                      </div>
                    ) : null}
                  </Reveal>
                ) : null}
                <SitemapLinks draft={draft} showXmlLink={Boolean(block.showXmlLink)} />
              </PageSection>
            );

          case 'map':
            return (
              <div {...fieldAttrs(draft, 'heading', 'Heading')} key={key}>
                <ContactMap
                  brand={settings?.brand}
                  eyebrow={plain(block.eyebrow)}
                  heading={plain(block.heading)}
                  address={plain(block.address) || settings?.address}
                  latitude={block.latitude}
                  longitude={block.longitude}
                  googleMapsUrl={block.googleMapsUrl}
                  googleMapsLabel={block.googleMapsLabel}
                  appleMapsUrl={block.appleMapsUrl}
                  appleMapsLabel={block.appleMapsLabel}
                />
              </div>
            );

          case 'parking':
            return (
              <div {...fieldAttrs(draft, 'heading', 'Heading')} key={key}>
                <ParkingSection
                  eyebrow={plain(block.eyebrow)}
                  heading={plain(block.heading)}
                  intro={typeof block.intro === 'string' ? block.intro : null}
                  locations={resolveParkingLocations(block.locations)}
                  draft={draft}
                />
              </div>
            );

          default:
            return null;
        }
      }).map((node: ReactNode, index: number) => {
        const block = layout[index];
        if (!node) return null;
        // Draft previews mark each section so a click can open its block in the
        // admin; public HTML stays exactly as the block rendered it.
        return (
          <EditableBlock
            key={block.id || index}
            field="layout"
            index={index}
            blockType={block.blockType}
            enabled={draft}
          >
            {node}
          </EditableBlock>
        );
      })}
    </>
  );
}

/** Render a `cardGrid` block from services, projects, posts, FAQs, testimonials, or custom cards. */
async function CardGrid({
  block,
  draft,
  showEmpty,
  tone,
  isHome,
  isProjectsIndex,
  routes,
}: {
  block: any;
  draft: boolean;
  showEmpty: boolean;
  tone: string;
  isHome: boolean;
  isProjectsIndex: boolean;
  routes: ContentRoutes;
}) {
  const limit = Number(block.limit);
  const eyebrow = plain(block.eyebrow);
  const headingText = plain(block.heading);
  const header = (action?: ReactNode) => (
    <SectionHeader
      eyebrow={eyebrow}
      heading={headingText}
      action={action}
      tightTracking
      eyebrowAttributes={fieldAttrs(draft, 'eyebrow', 'Eyebrow')}
      headingAttributes={fieldAttrs(draft, 'heading', 'Heading')}
    />
  );

  if (block.source === 'services') {
    if (routes.services.enabled === false) return null;
    const servicesPath = sectionPath('services', routes);
    const services = await getCmsServices(draft);
    const chosenIds = relationshipIds(block.selectedServices);
    const items = chosenIds.length
      ? selectedInOrder(services, chosenIds, (item) => item.id)
      : services.slice(0, limit);
    const action = isHome ? (
      <SectionViewMore href={servicesPath} label={`View all ${routes.services.label.toLowerCase()}`} />
    ) : undefined;

    if (!items.length) {
      if (!showEmpty) return null;
      return (
        <PageSection tone={tone}>
          {header(action)}
          <EmptyState title="No services yet" description="Published services will appear here." />
        </PageSection>
      );
    }

    return (
      <PageSection tone={tone}>
        {header(action)}
        <Grid columns={3}>
          {items.map((item) => (
            <ServiceCard key={item.slug} service={item} hrefBase={servicesPath} />
          ))}
        </Grid>
      </PageSection>
    );
  }

  if (block.source === 'projects') {
    if (routes.projects.enabled === false) return null;
    const projectsPath = sectionPath('projects', routes);
    const projects = await getCmsProjects(draft);
    const chosenIds = relationshipIds(block.selectedProjects);
    // The Projects index tabs and paginates every published piece, so its
    // block limit must not hide pieces that belong on a later page.
    const items = chosenIds.length
      ? selectedInOrder(projects, chosenIds, (item) => item.id)
      : isProjectsIndex
        ? projects
        : projects.slice(0, limit);
    const action = isHome ? (
      <SectionViewMore href={projectsPath} label={`View ${routes.projects.label.toLowerCase()}`} />
    ) : undefined;

    if (!items.length) {
      if (!showEmpty) return null;
      return (
        <PageSection tone={tone}>
          {header(action)}
          <EmptyState title="No projects yet" description="Published projects will appear here." />
        </PageSection>
      );
    }

    return (
      <PageSection tone={tone}>
        {header(action)}
        {isProjectsIndex ? (
          <ProjectBrowser
            projects={items}
            hrefBase={projectsPath}
            projectsLabel={routes.projects.label}
          />
        ) : limit > 3 ? (
          <ProjectShowcase projects={items} hrefBase={projectsPath} />
        ) : (
          <Grid columns={3}>
            {items.map((item) => (
              <ProjectCard key={item.slug} project={item} hrefBase={projectsPath} />
            ))}
          </Grid>
        )}
      </PageSection>
    );
  }

  if (block.source === 'posts') {
    if (routes.posts.enabled === false) return null;
    const postsPath = sectionPath('posts', routes);
    const posts = await getCmsPosts(draft);
    const chosenIds = relationshipIds(block.selectedPosts);
    const items = chosenIds.length
      ? selectedInOrder(posts, chosenIds, (item) => item.id)
      : posts.slice(0, limit);
    if (!items.length) return null;

    const action = isHome ? (
      <SectionViewMore href={postsPath} label={`View ${routes.posts.label.toLowerCase()}`} />
    ) : undefined;

    return (
      <PageSection tone={tone}>
        {header(action)}
        <Grid columns={3}>
          {items.map((item) => (
            <PostCard key={item.slug} post={item} hrefBase={postsPath} />
          ))}
        </Grid>
      </PageSection>
    );
  }

  if (block.source === 'faqs') {
    if (routes.faqs.enabled === false) return null;
    const groups = await getCmsFaqGroups(draft);
    const allItems = groups.flatMap((group) => group.items);
    const chosenIds = relationshipIds(block.selectedFaqs);
    const chosen = selectedInOrder(allItems, chosenIds, (item) => item.docId);
    const visibleGroups = chosenIds.length
      ? groups
          .map((group) => ({
            ...group,
            items: chosen.filter((item) =>
              group.items.some((groupItem) => groupItem.docId === item.docId),
            ),
          }))
          .filter((group) => group.items.length)
      : groups;
    const action = isHome ? (
      <SectionViewMore
        href={sectionPath('faqs', routes)}
        label={`View all ${routes.faqs.label}`}
      />
    ) : undefined;

    if (!(chosenIds.length ? chosen.length : allItems.length)) {
      if (!showEmpty) return null;
      return (
        <PageSection tone={tone}>
          {header(action)}
          <EmptyState
            title="No FAQs yet"
            description="Published questions and answers will appear here."
          />
        </PageSection>
      );
    }

    if (isHome) {
      return (
        <PageSection tone={tone}>
          {header(action)}
          <FaqAccordion items={chosenIds.length ? chosen : faqPreviewItems(groups, limit)} />
        </PageSection>
      );
    }

    return (
      <PageSection tone={tone}>
        {header()}
        <div className="grid gap-10">
          {visibleGroups.map((group) => (
            <div key={group.title}>
              <Reveal>
                <h3 className="mb-5 font-heading text-[clamp(1.25rem,2.4vw,1.8rem)] font-medium">
                  {group.title}
                </h3>
              </Reveal>
              <FaqAccordion items={group.items} />
            </div>
          ))}
        </div>
      </PageSection>
    );
  }

  if (block.source === 'testimonials') {
    if (routes.testimonials.enabled === false) return null;
    const chosenIds = relationshipIds(block.selectedTestimonials);
    return (
      <TestimonialsSection
        draft={draft}
        showEmpty={showEmpty}
        eyebrow={eyebrow}
        heading={headingText}
        limit={limit}
        paginate={showEmpty}
        selectedIds={chosenIds}
        showViewMore={isHome && !chosenIds.length}
        sectionLabel={routes.testimonials.label}
        viewMoreHref={sectionPath('testimonials', routes)}
      />
    );
  }

  const cards = Array.isArray(block.cards) ? block.cards : [];
  const cardColumns = cards.length === 4 ? 4 : 3;

  return (
    <PageSection tone={tone}>
      {header()}
      <Grid columns={cardColumns}>
        {cards.map((card: any) => {
          const cardTitle = plain(card.title);
          const cardDescription = plain(card.description);
          const link = resolveLink(card.link, '', routes);
          // A macro link in the card copy is the card's link. Do not wrap the card
          // in a second anchor around it; render the rich text so the macro's URL
          // and current value are the visible link.
          const hasInlineLink =
            Boolean(link) &&
            (hasLexicalLink(card.title) || hasLexicalLink(card.description));
          const wrapWithLink = Boolean(link && !hasInlineLink);

          const cardElement = (
            <Card className="h-full">
              <CardContent className="flex h-full flex-col gap-4">
                <span className="font-mono text-label font-semibold tracking-[0.04em] text-primary-strong">
                  {card.number}
                </span>
                <h3
                  {...fieldAttrs(draft, 'cards', 'Cards')}
                  className={`break-words font-heading text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight tracking-tight [overflow-wrap:anywhere]${
                    wrapWithLink ? ' transition-colors duration-200 group-hover:text-primary-strong' : ''
                  }`}
                >
                  <InlineRichCopy value={card.title} />
                </h3>
                <div {...fieldAttrs(draft, 'cards', 'Cards')} className="break-words text-copy leading-relaxed text-muted-foreground [overflow-wrap:anywhere] [&_p]:m-0 [&_p+p]:mt-3">
                  {lexicalValue(card.description) ? (
                    <LexicalContent data={card.description} />
                  ) : (
                    <span className="whitespace-pre-line">{cardDescription}</span>
                  )}
                </div>
              </CardContent>
            </Card>
          );

          return (
            <Reveal className="h-full" key={card.id || cardTitle}>
              {wrapWithLink && link ? (
                <Link
                  className="group block h-full min-w-0 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  href={link.href}
                  target={link.newTab ? '_blank' : undefined}
                  rel={link.newTab ? 'noopener noreferrer' : undefined}
                >
                  {cardElement}
                </Link>
              ) : (
                cardElement
              )}
            </Reveal>
          );
        })}
      </Grid>
    </PageSection>
  );
}

/** Render the Posts archive block. */
async function PostsBlock({
  draft,
  hrefBase,
  label,
}: {
  draft: boolean;
  hrefBase: string;
  label: string;
}) {
  const [posts, categories] = await Promise.all([
    getCmsPosts(draft),
    getCmsPostCategories(),
  ]);
  return (
    <section className="theme-band-deep border-b border-border py-8 md:py-16">
      <div className={CONTAINER_CLASS}>
        <PostBrowser
          posts={posts}
          categoryOptions={categories.map((category) => category.title)}
          hrefBase={hrefBase}
          label={label}
        />
      </div>
    </section>
  );
}

/** Render a Form Builder block alongside its intro card. */
async function FormBlock({ block, tone, draft }: { block: any; tone: string; draft: boolean }) {
  const form = typeof block.form === 'object' ? block.form : null;
  if (!form) return null;
  return (
    <PageSection tone={tone}>
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="h-full gap-0 overflow-hidden py-0">
          <div {...fieldAttrs(draft, 'heading', 'Heading')}>
            <PageHeader
              label={plain(block.eyebrow)}
              title={plain(block.heading) || plain(form.title)}
              lead={lexicalToPlainText(block.description)}
              leadContent={lexicalValue(block.description) ?? undefined}
              className="h-full bg-transparent !py-6 md:!py-8"
            />
          </div>
        </Card>
        <PayloadForm form={form} />
      </div>
    </PageSection>
  );
}
