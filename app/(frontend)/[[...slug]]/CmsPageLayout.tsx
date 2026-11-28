import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AutoLinkText } from '@/components/AutoLinkText';
import { InlineLexicalContent, LexicalContent } from '@/components/LexicalContent';
import { ContactMap } from '@/components/ContactMap';
import { ClothCardBackground } from '@/components/ClothCardBackground';
import { CtaBand } from '@/components/CtaBand';
import { FactStrip } from '@/components/FactStrip';
import { Grid } from '@/components/Grid';
import { PageHeader } from '@/components/PageHeader';
import { ParkingSection } from '@/components/ParkingSection';
import { ProjectCard } from '@/components/ProjectCard';
import { ReviewInvite } from '@/components/ReviewInvite';
import { ThreadCard } from '@/components/ThreadCard';
import { ThreadBrowser } from '@/components/ThreadBrowser';
import { ThreadForm } from '@/components/ThreadForm';
import { ServiceCard } from '@/components/ServiceCard';
import { SitemapLinks } from '@/components/SitemapLinks';
import { ProjectBrowser } from '@/components/ProjectBrowser';
import { ProjectGallery } from '@/components/ProjectGallery';
import { TestimonialsSection } from '@/components/TestimonialsSection';
import { EmptyState } from '@/components/EmptyState';
import { FaqAccordion } from '@/components/FaqAccordion';
import { COMPANY } from '@/data/company';
import { APPLE_MAPS_PLACE_URL, GOOGLE_MAPS_PLACE_URL, MAP_LOCATION, resolveParkingLocations } from '@/lib/map';
import { canonicalPagePath } from '@/lib/routes';
import { PayloadForm } from '@/components/PayloadForm';
import { Reveal } from '@/components/Reveal';
import { ThreadRule } from '@/components/ThreadRule';
import { TypingTitle } from '@/components/TypingTitle';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getCmsFaqGroups, getCmsProjects, getCmsThreadCategories, getCmsThreads, getCmsServices, getCmsSettings, type FaqGroup } from '@/lib/cms';
import { hasAutoLink } from '@/lib/autolink';
import { legacyCmsLink, legacyLink, normalizeThreadCopy, resolveLink } from '@/lib/links';
import { JsonLd } from '@/components/JsonLd';
import { hasLexicalLink, lexicalToPlainText, lexicalValue } from '@/lib/lexical/text';
import { breadcrumbNode, faqNode, faqQuestions, itemListNode, webPageNode } from '@/lib/schema';

const pageLabel = 'font-mono text-label font-medium uppercase leading-5 tracking-[0.14em]';
const plain = (value: unknown): string => lexicalToPlainText(value);

function RichCopy({ value, className }: { value: unknown; className?: string }) {
  const content = lexicalValue(value);
  if (content) return <LexicalContent data={content} className={className} />;
  if (!value) return null;
  return (
    <p className={className}>
      <AutoLinkText text={lexicalToPlainText(value)} />
    </p>
  );
}

function InlineRichCopy({ value }: { value: unknown }) {
  const content = lexicalValue(value);
  if (content) return <InlineLexicalContent data={content} />;
  return <AutoLinkText text={lexicalToPlainText(value)} />;
}

function richFacts(facts: unknown) {
  if (!Array.isArray(facts)) return undefined;
  return facts.map((fact) => {
    const row = (fact ?? {}) as { id?: string; text?: unknown };
    return { id: row.id, text: plain(row.text) };
  });
}
const pageWrap = 'mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11';
const pageTightSection = 'relative overflow-x-clip border-b border-border py-10 md:py-14 lg:py-20';
const sectionBands = ['theme-band-wine', 'theme-band-deep', 'theme-band-rose', 'theme-band-thread'] as const;
const innerPageBands = ['theme-band-wine', 'theme-band-deep', 'theme-band-rose'] as const;
/** The stitched grid is a home-page flourish; inner pages keep the calmer bands. */
const bandFor = (index: number, isHome: boolean) => {
  const bands = isHome ? sectionBands : innerPageBands;
  return bands[index % bands.length];
};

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

/** Keep the home FAQ preview varied instead of taking every question from
 * the first group. */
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
  return value.flatMap((entry) => {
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
  }).filter(Boolean);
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

function pageSchemaType(path: string): 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage' | 'FAQPage' {
  if (path === '/about') return 'AboutPage';
  if (path === '/contact') return 'ContactPage';
  if (path === '/faq') return 'FAQPage';
  if (path === '/services' || path === '/gallery' || path === '/threads' || path === '/testimonials') return 'CollectionPage';
  return 'WebPage';
}

export async function CmsPageLayout({ page, isHome, draft }: { page: any; isHome: boolean; draft: boolean }) {
  const layout = Array.isArray(page.layout) ? page.layout : [];
  const pagePath = isHome ? '/' : canonicalPagePath(String(page.slug ?? ''));
  const pageTitle = normalizeThreadCopy(page.title);
  const pageCrumbs: { label: string; href?: string }[] = isHome
    ? []
    : [{ label: 'Home', href: '/' }, { label: pageTitle }];
  /** Home shows a review ask right after the testimonials preview, or at the end when
   * the page has no testimonials section. Kept out of the CMS layout so the band
   * follows the reviews it belongs to, and original indexes keep the band colours stable. */
  const renderBlocks: { block: any; index: number }[] = [];
  layout.forEach((block: any, index: number) => {
    renderBlocks.push({ block, index });
    const showsTestimonials =
      block.blockType === 'testimonials' ||
      (block.blockType === 'cardGrid' && block.source === 'testimonials');
    if (isHome && showsTestimonials) {
      renderBlocks.push({ block: { blockType: 'reviewInvite', id: 'review-invite' }, index });
    }
  });
  if (isHome && !renderBlocks.some(({ block }) => block.blockType === 'reviewInvite')) {
    renderBlocks.push({ block: { blockType: 'reviewInvite', id: 'review-invite' }, index: layout.length });
  }
  // Pages seeded before the Threads or Sitemap listings became CMS blocks keep
  // working without a content migration. Once the block is added in the CMS,
  // the fallback stops rendering and editors control it like any other block.
  if (!isHome && pagePath === '/threads' && !layout.some((block: any) => block.blockType === 'threads')) {
    renderBlocks.push({
      block: { blockType: 'threads', id: 'legacy-threads', showSubscribe: true },
      index: layout.length,
    });
  }
  if (!isHome && pagePath === '/sitemap' && !layout.some((block: any) => block.blockType === 'sitemap')) {
    renderBlocks.push({
      block: { blockType: 'sitemap', id: 'legacy-sitemap', showXmlLink: true },
      index: layout.length,
    });
  }
  const settings = await getCmsSettings(draft);
  /** Listing pages name the collection they exist to show, so an empty
   * collection gets an explanation there but stays silent on the home page. */
  const ownCollection =
    pagePath === '/services'
      ? 'services'
      : pagePath === '/gallery'
        ? 'projects'
        : pagePath === '/faq'
          ? 'faqs'
          : pagePath === '/testimonials'
            ? 'testimonials'
            : null;
  const hero = layout.find((block: any) => block.blockType === 'hero');
  const description = normalizeThreadCopy(page?.meta?.description || plain(hero?.lead) || '');
  const legacyMapAddress = settings?.address || settings?.location?.summary;
  const hasFaqs = layout.some((block: any) => block.blockType === 'cardGrid' && block.source === 'faqs');
  const isFaqPage = pagePath === '/faq';
  const faqItems = hasFaqs ? (await getCmsFaqGroups(draft)).flatMap((group) => group.items) : [];
  const collectionItems =
    pagePath === '/services'
      ? (await getCmsServices(draft)).map((item) => ({ title: item.title, slug: item.slug }))
      : pagePath === '/gallery'
        ? (await getCmsProjects(draft)).map((item) => ({ title: item.title, slug: item.slug }))
        : pagePath === '/threads'
          ? (await getCmsThreads(draft)).map((item) => ({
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
      type: pageSchemaType(pagePath),
      breadcrumb: !isHome,
      mainEntity: isFaqPage && faqItems.length ? faqQuestions(faqItems) : undefined,
      dateModified: typeof page.updatedAt === 'string' ? page.updatedAt : undefined,
    }),
    ...(isHome ? [] : [breadcrumbNode(pageCrumbs, pagePath)]),
    ...(collectionItems.length
      ? [itemListNode({ name: normalizeThreadCopy(page.title), items: collectionItems, path: pagePath })]
      : []),
    ...(!isFaqPage && faqItems.length ? [faqNode(faqItems, pagePath)] : []),
  ];

  return (
    <>
      <JsonLd nodes={schemaNodes} />
      {renderBlocks.map(({ block, index }) => {
        switch (block.blockType) {
          case 'hero': {
            const primary = resolveLink(block.primaryLink) ?? legacyLink(block.primaryHref, block.primaryLabel);
            const secondary = resolveLink(block.secondaryLink) ?? legacyLink(block.secondaryHref, block.secondaryLabel);
            const heroTitle = normalizeThreadCopy(plain(block.title));

            if (isHome) {
              return (
                <section className="theme-home-hero relative isolate overflow-x-clip border-b border-border" key={block.id || index}>
                  <div className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:repeating-linear-gradient(0deg,transparent_0_31px,var(--border)_31px_32px),repeating-linear-gradient(90deg,transparent_0_31px,var(--border)_31px_32px)]" aria-hidden="true" />
                  <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full text-primary/20" fill="none" preserveAspectRatio="none" viewBox="0 0 1440 820">
                    <path d="M-80 690C190 510 390 790 680 610S1170 330 1520 500" stroke="currentColor" strokeDasharray="11 10" strokeWidth="1.3" />
                    <path d="M1110 -50C970 170 1270 255 1130 465S970 700 1230 770" opacity="0.7" stroke="currentColor" strokeDasharray="3 12" strokeWidth="1" />
                    <circle cx="1178" cy="226" r="166" opacity="0.35" stroke="currentColor" strokeDasharray="8 8" strokeWidth="1" />
                  </svg>
                  <div className="relative mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 sm:py-12 lg:px-11 lg:py-16">
                    <div className="home-hero-panel relative mx-auto max-w-5xl overflow-hidden border border-border/70 px-5 py-10 text-center sm:px-10 sm:py-14 lg:px-16 lg:py-16">
                      <ClothCardBackground />
                      <div className="home-hero-panel-inset pointer-events-none absolute inset-2 border border-dashed border-primary/25" aria-hidden="true" />
                      <div className="relative">
                        {block.eyebrow ? <p className="font-mono text-label font-semibold uppercase leading-5 tracking-[0.16em] text-primary-strong">{normalizeThreadCopy(plain(block.eyebrow))}</p> : null}
                        <h1 aria-label={heroTitle} className="mt-4 whitespace-nowrap font-script text-[clamp(2.4rem,8.5vw,7rem)] font-normal leading-[0.8] tracking-[-0.01em] text-primary-strong"><TypingTitle text={heroTitle} /></h1>
                        {block.highlight ? <p className="mt-4 font-heading text-[clamp(1.15rem,2.4vw,1.7rem)] italic leading-tight text-foreground">“{normalizeThreadCopy(plain(block.highlight))}”</p> : null}
                        <ThreadRule className="mx-auto my-6 h-3 w-60 text-primary/70" />
                        <RichCopy value={block.lead} className="mx-auto max-w-[58ch] text-[clamp(1rem,1.45vw,1.15rem)] font-medium leading-[1.75] text-foreground/90" />
                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                          {primary ? <Button asChild size="lg"><Link href={primary.href} target={primary.newTab ? '_blank' : undefined} rel={primary.newTab ? 'noopener noreferrer' : undefined}>{primary.label}<ArrowRight size={15} aria-hidden="true" /></Link></Button> : null}
                          {secondary ? <Button asChild variant="outline" size="lg"><Link href={secondary.href} target={secondary.newTab ? '_blank' : undefined} rel={secondary.newTab ? 'noopener noreferrer' : undefined}>{secondary.label}</Link></Button> : null}
                        </div>
                        <p className="mt-7 font-heading text-[clamp(0.95rem,1.5vw,1.2rem)] font-semibold leading-tight text-foreground">{settings?.hours || COMPANY.hours}</p>
                      </div>
                    </div>
                    <FactStrip facts={richFacts(block.facts)} className="mt-8" />
                  </div>
                </section>
              );
            }

            return (
              <PageHeader
                key={block.id || index}
                label={plain(block.eyebrow)}
                title={plain(block.title)}
                highlight={plain(block.highlight)}
                lead={plain(block.lead)}
                leadContent={lexicalValue(block.lead) ?? undefined}
                breadcrumbs={isHome ? undefined : pageCrumbs}
                facts={richFacts(block.facts)}
                actions={
                  primary || secondary ? (
                    <>
                      {primary ? <Button asChild size="lg"><Link href={primary.href} target={primary.newTab ? '_blank' : undefined} rel={primary.newTab ? 'noopener noreferrer' : undefined}>{primary.label}<ArrowRight size={15} aria-hidden="true" /></Link></Button> : null}
                      {secondary ? <Button asChild variant="outline" size="lg"><Link href={secondary.href} target={secondary.newTab ? '_blank' : undefined} rel={secondary.newTab ? 'noopener noreferrer' : undefined}>{secondary.label}</Link></Button> : null}
                    </>
                  ) : undefined
                }
              />
            );
          }
          case 'content':
            return (
              <section className={`${pageTightSection} ${bandFor(index, isHome)}`} key={block.id || index}>
                <div className={pageWrap}>
                  {block.eyebrow || block.heading ? <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-6"><div>{block.eyebrow ? <span className={pageLabel}>{normalizeThreadCopy(plain(block.eyebrow))}</span> : null}{block.heading ? <h2 className="mt-3 break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-tight tracking-tight [overflow-wrap:anywhere]">{normalizeThreadCopy(plain(block.heading))}</h2> : null}</div></Reveal> : null}
                  <Reveal><div className="max-w-[68ch] text-base leading-[1.75] [&_h2]:mb-[0.7em] [&_h2]:mt-[2.2em] [&_h2]:font-heading [&_h2]:text-[clamp(1.6rem,2.6vw,2.3rem)] [&_h2]:font-medium [&_h2]:tracking-tight [&_h2:first-child]:mt-0 [&_li]:relative [&_li]:pl-6 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.68em] [&_li]:before:size-[7px] [&_li]:before:bg-primary [&_li]:before:content-[''] [&_ul]:mb-5 [&_ul]:grid [&_ul]:list-none [&_ul]:gap-2.5"><LexicalContent data={block.content} /></div></Reveal>
                </div>
              </section>
            );
          case 'cta':
            return (
              <CtaBand
                key={block.id || index}
                title={plain(block.title)}
                text={plain(block.text)}
                primaryLink={block.primaryLink ?? legacyCmsLink(block.primaryHref, block.primaryLabel)}
                secondaryLink={block.secondaryLink ?? legacyCmsLink(block.secondaryHref, block.secondaryLabel)}
              />
            );
          case 'testimonials':
            return <TestimonialsSection key={block.id || index} draft={draft} showEmpty={ownCollection === 'testimonials'} eyebrow={plain(block.eyebrow)} heading={plain(block.heading)} limit={Number(block.limit || 12)} paginate={ownCollection === 'testimonials'} />;
          case 'reviewInvite':
            return <ReviewInvite key={block.id || index} />;
          case 'cardGrid':
            return <CardGrid key={block.id || index} block={block} draft={draft} showEmpty={ownCollection === block.source} tone={bandFor(index, isHome)} isHome={isHome} isGallery={pagePath === '/gallery'} />;
          case 'form':
            return <FormBlock key={block.id || index} block={block} tone={bandFor(index, isHome)} />;
          case 'threads':
            return <ThreadsBlock key={block.id || index} draft={draft} showSubscribe={block.showSubscribe !== false} />;
          case 'sitemap':
            return (
              <section className={`${pageTightSection} ${bandFor(index, isHome)}`} key={block.id || index}>
                <div className={pageWrap}>
                  {block.eyebrow || block.heading || block.notice ? (
                    <Reveal className="mb-10">
                      {block.eyebrow ? <span className={pageLabel}>{plain(block.eyebrow)}</span> : null}
                      {block.heading ? <h2 className="mt-3 break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-tight tracking-tight [overflow-wrap:anywhere]">{plain(block.heading)}</h2> : null}
                      {block.notice ? <RichCopy value={block.notice} className="mt-4 max-w-[68ch] text-copy leading-relaxed text-muted-foreground" /> : null}
                    </Reveal>
                  ) : null}
                  <SitemapLinks draft={draft} showXmlLink={block.showXmlLink !== false} />
                </div>
              </section>
            );
          case 'map':
            return (
              <ContactMap
                key={block.id || index}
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
            );
          case 'parking':
            return (
              <ParkingSection
                key={block.id || index}
                eyebrow={plain(block.eyebrow)}
                heading={plain(block.heading)}
                intro={typeof block.intro === 'string' ? block.intro : null}
                locations={resolveParkingLocations(block.locations)}
                draft={draft}
              />
            );
          default:
            return null;
        }
      })}
      {['/contact', '/where-we-work'].includes(pagePath) && !layout.some((block: any) => block.blockType === 'map') ? (
        <ContactMap
          eyebrow={pagePath === '/where-we-work' ? 'Find us' : undefined}
          heading={pagePath === '/where-we-work' ? 'Find the shop' : undefined}
          address={legacyMapAddress}
          latitude={MAP_LOCATION.latitude}
          longitude={MAP_LOCATION.longitude}
          googleMapsUrl={GOOGLE_MAPS_PLACE_URL}
          appleMapsUrl={APPLE_MAPS_PLACE_URL}
        />
      ) : null}
    </>
  );
}

async function CardGrid({
  block,
  draft,
  showEmpty,
  tone,
  isHome,
  isGallery,
}: {
  block: any;
  draft: boolean;
  showEmpty: boolean;
  tone: string;
  isHome: boolean;
  isGallery: boolean;
}) {
  const limit = Number(block.limit || 6);
  const heading = (action?: ReactNode) =>
    block.eyebrow || block.heading ? (
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          {block.eyebrow ? <span className={pageLabel}>{normalizeThreadCopy(plain(block.eyebrow))}</span> : null}
          {block.heading ? <h2 className="mt-3 break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-tight tracking-[-0.04em] [overflow-wrap:anywhere]">{normalizeThreadCopy(plain(block.heading))}</h2> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </Reveal>
    ) : null;
  if (block.source === 'services') {
    const services = await getCmsServices(draft);
    const chosenIds = relationshipIds(block.selectedServices);
    const items = chosenIds.length
      ? selectedInOrder(services, chosenIds, (item) => item.id)
      : services.slice(0, limit);
    const action = isHome ? <SectionViewMore href="/services" label="View all services" /> : undefined;
    if (!items.length) {
      if (!showEmpty) return null;
      return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<EmptyState title="No services yet" description="Published services will appear here." /></div></section>;
    }
    return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<Grid columns={3}>{items.map((item) => <ServiceCard key={item.slug} service={item} />)}</Grid></div></section>;
  }
  if (block.source === 'projects') {
    const projects = await getCmsProjects(draft);
    const chosenIds = relationshipIds(block.selectedProjects);
    // The gallery listing tabs and paginates every published piece, so its
    // block limit must not hide pieces that belong on a later page.
    const items = chosenIds.length
      ? selectedInOrder(projects, chosenIds, (item) => item.id)
      : isGallery
        ? projects
        : projects.slice(0, limit);
    const action = isHome ? <SectionViewMore href="/gallery" label="View the gallery" /> : undefined;
    if (!items.length) {
      if (!showEmpty) return null;
      return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<EmptyState title="No projects yet" description="Published projects will appear here." /></div></section>;
    }
    if (isGallery) return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<ProjectBrowser projects={items} /></div></section>;
    if (limit > 3) return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<ProjectGallery projects={items} /></div></section>;
    return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<Grid columns={3}>{items.map((item) => <ProjectCard key={item.slug} project={item} />)}</Grid></div></section>;
  }
  if (block.source === 'newsletter') {
    const threads = await getCmsThreads(draft);
    const chosenIds = relationshipIds(block.selectedThreads);
    const items = chosenIds.length
      ? selectedInOrder(threads, chosenIds, (item) => item.id)
      : threads.slice(0, limit);
    if (!items.length) return null;
    const action = isHome ? <SectionViewMore href="/threads" label="View all notes" /> : undefined;
    return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<Grid columns={3}>{items.map((item) => <ThreadCard key={item.slug} thread={item} />)}</Grid></div></section>;
  }
  if (block.source === 'faqs') {
    const groups = await getCmsFaqGroups(draft);
    const allItems = groups.flatMap((group) => group.items);
    const chosenIds = relationshipIds(block.selectedFaqs);
    const chosen = selectedInOrder(allItems, chosenIds, (item) => item.docId);
    const visibleGroups = chosenIds.length
      ? groups
          .map((group) => ({
            ...group,
            items: chosen.filter((item) => group.items.some((groupItem) => groupItem.docId === item.docId)),
          }))
          .filter((group) => group.items.length)
      : groups;
    const action = isHome ? <SectionViewMore href="/faq" label="View all FAQs" /> : undefined;
    if (!(chosenIds.length ? chosen.length : allItems.length)) {
      if (!showEmpty) return null;
      return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<EmptyState title="No FAQs yet" description="Published questions and answers will appear here." /></div></section>;
    }
    if (isHome) {
      return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<FaqAccordion items={chosenIds.length ? chosen : faqPreviewItems(groups, limit)} /></div></section>;
    }
    return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading()}<div className="grid gap-10">{visibleGroups.map((group) => <div key={group.title}><Reveal><h3 className="mb-5 font-heading text-[clamp(1.25rem,2.4vw,1.8rem)] font-medium">{group.title}</h3></Reveal><FaqAccordion items={group.items} /></div>)}</div></div></section>;
  }
  if (block.source === 'testimonials') {
    const chosenIds = relationshipIds(block.selectedTestimonials);
    return <TestimonialsSection draft={draft} showEmpty={showEmpty} eyebrow={plain(block.eyebrow)} heading={plain(block.heading)} limit={limit} paginate={showEmpty} selectedIds={chosenIds} showViewMore={isHome && !chosenIds.length} />;
  }
  const cardColumns = (block.cards || []).length === 4 ? 4 : 3;
  return (
    <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading()}<Grid columns={cardColumns}>{(block.cards || []).map((card: any) => {
      const cardTitle = plain(card.title);
      const cardDescription = plain(card.description);
      const link = resolveLink(card.link) ?? legacyLink(card.href, cardTitle);
      // A macro link in the card copy is the card's link. Do not wrap the card
      // in a second anchor around it; render the rich text so the macro's URL
      // and current value are the visible link.
      const hasInlineLink = Boolean(link) && (
        hasLexicalLink(card.title) ||
        hasLexicalLink(card.description) ||
        hasAutoLink(cardTitle) ||
        hasAutoLink(cardDescription)
      );
      return (
      <Reveal className="h-full" key={card.id || cardTitle}>
        {link && !hasInlineLink ? (
          <Link className="group block h-full min-w-0 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={link.href} target={link.newTab ? '_blank' : undefined} rel={link.newTab ? 'noopener noreferrer' : undefined}>
            <Card className="h-full">
              <CardContent className="flex h-full flex-col gap-4">
                <span className="font-mono text-label font-semibold tracking-[0.04em] text-primary-strong">{card.number}</span>
                <h3 className="break-words font-heading text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight tracking-tight transition-colors duration-200 group-hover:text-primary-strong [overflow-wrap:anywhere]"><InlineRichCopy value={card.title} /></h3>
                <div className="break-words text-copy leading-relaxed text-muted-foreground [overflow-wrap:anywhere] [&_p]:m-0 [&_p+p]:mt-3">
                  {lexicalValue(card.description) ? <LexicalContent data={card.description} /> : <AutoLinkText text={cardDescription} />}
                </div>
              </CardContent>
            </Card>
          </Link>
        ) : (
          <Card className="h-full">
            <CardContent className="flex h-full flex-col gap-4">
              <span className="font-mono text-label font-semibold tracking-[0.04em] text-primary-strong">{card.number}</span>
              <h3 className="break-words font-heading text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight tracking-tight [overflow-wrap:anywhere]"><InlineRichCopy value={card.title} /></h3>
              <div className="break-words text-copy leading-relaxed text-muted-foreground [overflow-wrap:anywhere] [&_p]:m-0 [&_p+p]:mt-3">
                {lexicalValue(card.description) ? <LexicalContent data={card.description} /> : <AutoLinkText text={cardDescription} />}
              </div>
            </CardContent>
          </Card>
        )}
      </Reveal>
      );
    })}</Grid></div></section>
  );
}

async function ThreadsBlock({ draft, showSubscribe }: { draft: boolean; showSubscribe: boolean }) {
  const [threads, categories] = await Promise.all([
    getCmsThreads(draft),
    getCmsThreadCategories(),
  ]);
  return (
    <section className="theme-band-deep border-b border-border py-8 md:py-16">
      <div className={pageWrap}>
        {showSubscribe ? <ThreadForm /> : null}
        <ThreadBrowser threads={threads} categoryOptions={categories.map((category) => category.title)} />
      </div>
    </section>
  );
}

async function FormBlock({ block, tone }: { block: any; tone: string }) {
  const form = typeof block.form === 'object' ? block.form : null;
  if (!form) return null;
  return (
    <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}><div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[0.8fr_1.2fr]"><Card className="h-full gap-0 overflow-hidden py-0"><PageHeader label={plain(block.eyebrow) || 'Form'} title={plain(block.heading) || plain(form.title)} lead={lexicalToPlainText(block.description)} leadContent={block.description} className="h-full bg-transparent !py-6 md:!py-8" /></Card><PayloadForm form={form} /></div></div></section>
  );
}
