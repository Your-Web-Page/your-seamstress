import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { RichText } from '@payloadcms/richtext-lexical/react';
import { ContactMap } from '@/components/ContactMap';
import { CtaBand } from '@/components/CtaBand';
import { Grid } from '@/components/Grid';
import { PageHeader } from '@/components/PageHeader';
import { ProjectCard } from '@/components/ProjectCard';
import { NewsletterCard } from '@/components/NewsletterCard';
import { ServiceCard } from '@/components/ServiceCard';
import { WorkBrowser } from '@/components/WorkBrowser';
import { TestimonialsSection } from '@/components/TestimonialsSection';
import { EmptyState } from '@/components/EmptyState';
import { FaqAccordion } from '@/components/FaqAccordion';
import { PayloadForm } from '@/components/PayloadForm';
import { Reveal } from '@/components/Reveal';
import { ThreadRule } from '@/components/ThreadRule';
import { TypingTitle } from '@/components/TypingTitle';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { siteCardClass, siteCardHoverClass, siteCardLiftClass } from '@/components/siteStyles';
import { getCmsFaqGroups, getCmsProjects, getCmsNewsletters, getCmsServices, getCmsSettings, type FaqGroup } from '@/lib/cms';
import { legacyCmsLink, legacyLink, resolveLink } from '@/lib/links';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbNode, faqNode, faqQuestions, itemListNode, webPageNode } from '@/lib/schema';

const pageLabel = 'font-mono text-xs font-medium uppercase leading-5 tracking-[0.14em]';
const pageWrap = 'mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11';
const pageTightSection = 'relative overflow-x-clip border-b border-border py-10 md:py-14 lg:py-20';
const sectionBands = ['theme-band-wine', 'theme-band-deep', 'theme-band-rose', 'theme-band-thread'] as const;
const bandFor = (index: number) => sectionBands[index % sectionBands.length];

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

function richTextToText(value: unknown): string {
  if (!value || typeof value !== 'object') return '';
  const root = (value as { root?: { children?: unknown[] } }).root;
  const walk = (node: unknown): string => {
    if (typeof node !== 'object' || node === null) return '';
    const n = node as { text?: unknown; children?: unknown[] };
    return typeof n.text === 'string'
      ? n.text
      : Array.isArray(n.children)
        ? n.children.map(walk).join('')
        : '';
  };
  return root?.children?.map(walk).join('\n') || '';
}

function pageSchemaType(path: string): 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage' | 'FAQPage' {
  if (path === '/about') return 'AboutPage';
  if (path === '/contact') return 'ContactPage';
  if (path === '/faq') return 'FAQPage';
  if (path === '/services' || path === '/our-work' || path === '/testimonials') return 'CollectionPage';
  return 'WebPage';
}

export async function CmsPageLayout({ page, isHome, draft }: { page: any; isHome: boolean; draft: boolean }) {
  const layout = Array.isArray(page.layout) ? page.layout : [];
  const pagePath = isHome ? '/' : `/${page.slug}`;
  const settings = pagePath === '/contact' ? await getCmsSettings(draft) : null;
  /** Listing pages name the collection they exist to show, so an empty
   * collection gets an explanation there but stays silent on the home page. */
  const ownCollection =
    pagePath === '/services'
      ? 'services'
      : pagePath === '/our-work'
        ? 'projects'
        : pagePath === '/faq'
          ? 'faqs'
          : pagePath === '/testimonials'
            ? 'testimonials'
            : null;
  const hero = layout.find((block: any) => block.blockType === 'hero');
  const description = page?.meta?.description || hero?.lead || '';
  const hasFaqs = layout.some((block: any) => block.blockType === 'cardGrid' && block.source === 'faqs');
  const isFaqPage = pagePath === '/faq';
  const faqItems = hasFaqs ? (await getCmsFaqGroups(draft)).flatMap((group) => group.items) : [];
  const collectionItems =
    pagePath === '/services'
      ? (await getCmsServices(draft)).map((item) => ({ title: item.title, slug: item.slug }))
      : pagePath === '/our-work'
        ? (await getCmsProjects(draft)).map((item) => ({ title: item.title, slug: item.slug }))
        : [];
  const schemaNodes = [
    webPageNode({
      path: pagePath,
      title: page.title,
      description,
      type: pageSchemaType(pagePath),
      breadcrumb: !isHome,
      mainEntity: isFaqPage && faqItems.length ? faqQuestions(faqItems) : undefined,
      dateModified: typeof page.updatedAt === 'string' ? page.updatedAt : undefined,
    }),
    ...(isHome
      ? []
      : [breadcrumbNode([{ label: 'Home', href: '/' }, { label: page.title }], pagePath)]),
    ...(collectionItems.length
      ? [itemListNode({ name: page.title, items: collectionItems, path: pagePath })]
      : []),
    ...(!isFaqPage && faqItems.length ? [faqNode(faqItems, pagePath)] : []),
  ];

  return (
    <>
      <JsonLd nodes={schemaNodes} />
      {layout.map((block: any, index: number) => {
        switch (block.blockType) {
          case 'hero': {
            const primary = resolveLink(block.primaryLink) ?? legacyLink(block.primaryHref, block.primaryLabel);
            const secondary = resolveLink(block.secondaryLink) ?? legacyLink(block.secondaryHref, block.secondaryLabel);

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
                    <div className="home-hero-panel relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-border/70 px-5 py-10 text-center sm:rounded-[2.75rem] sm:px-10 sm:py-14 lg:px-16 lg:py-16">
                      <div className="pointer-events-none absolute inset-2 rounded-[1.5rem] border border-dashed border-primary/25 sm:rounded-[2.25rem]" aria-hidden="true" />
                      <div className="relative">
                        {block.eyebrow ? <p className="font-mono text-[11px] font-semibold uppercase leading-5 tracking-[0.16em] text-primary-strong">{block.eyebrow}</p> : null}
                        <h1 aria-label={String(block.title ?? '')} className="mt-4 whitespace-nowrap font-script text-[clamp(2.4rem,8.5vw,7rem)] font-normal leading-[0.8] tracking-[-0.01em] text-primary-strong"><TypingTitle text={String(block.title ?? '')} /></h1>
                        {block.highlight ? <p className="mt-4 font-heading text-[clamp(1.15rem,2.4vw,1.7rem)] italic leading-tight text-foreground">“{block.highlight}”</p> : null}
                        <ThreadRule className="mx-auto my-6 h-3 w-60 text-primary/70" />
                        {block.lead ? <p className="mx-auto max-w-[58ch] text-[clamp(1rem,1.45vw,1.15rem)] font-medium leading-[1.75] text-foreground/90">{block.lead}</p> : null}
                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                          {primary ? <Button asChild size="lg"><Link href={primary.href} target={primary.newTab ? '_blank' : undefined} rel={primary.newTab ? 'noopener noreferrer' : undefined}>{primary.label}<ArrowRight size={15} aria-hidden="true" /></Link></Button> : null}
                          {secondary ? <Button asChild variant="outline" size="lg"><Link href={secondary.href} target={secondary.newTab ? '_blank' : undefined} rel={secondary.newTab ? 'noopener noreferrer' : undefined}>{secondary.label}</Link></Button> : null}
                        </div>
                        <p className="mt-7 font-mono text-[10px] font-semibold uppercase leading-5 tracking-[0.14em] text-muted-foreground">Open 9 AM – 8 PM daily · Appointments only</p>
                      </div>
                    </div>
                    {Array.isArray(block.facts) && block.facts.length > 0 ? <div className="mt-8 grid overflow-hidden rounded-[1.5rem] border border-border/70 bg-background/15 font-mono text-[10px] font-semibold uppercase leading-5 tracking-[0.09em] sm:grid-cols-2 lg:grid-cols-4">{block.facts.map((fact: { id?: string; text: string }, factIndex: number) => <Reveal className={`m-0 break-words px-4 py-3 text-foreground sm:px-6 ${factIndex ? 'border-t border-border/60 sm:border-t-0' : ''} ${factIndex % 2 ? 'sm:border-l' : ''} ${factIndex >= 2 ? 'lg:border-l lg:border-t-0' : ''}`} key={fact.id || fact.text}>{fact.text}</Reveal>)}</div> : null}
                  </div>
                </section>
              );
            }

            return (
              <section className="theme-page-header relative isolate overflow-x-clip border-b border-border" key={block.id || index}>
                <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(var(--border)_0.7px,transparent_0.7px)] [background-size:24px_24px]" aria-hidden="true" />
                <svg aria-hidden="true" className="pointer-events-none absolute -right-20 top-1/2 h-[120%] w-[52%] -translate-y-1/2 text-primary/10" fill="none" preserveAspectRatio="none" viewBox="0 0 620 420">
                  <path d="M-40 330C80 210 140 90 270 160S430 380 660 190" stroke="currentColor" strokeDasharray="9 9" strokeWidth="1.5" />
                  <path d="M0 80C130 10 260 190 380 100S540 20 680 100" opacity="0.65" stroke="currentColor" strokeDasharray="2 12" strokeWidth="1" />
                </svg>
                <div className="relative mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
                  <div className="grid grid-cols-1 items-center gap-8 py-8 md:py-10 lg:py-14">
                    <Reveal className="relative z-10 flex flex-col items-start gap-7">
                      {block.eyebrow ? <p className="font-mono text-xs font-semibold uppercase leading-5 tracking-[0.12em] text-primary-strong">{block.eyebrow}</p> : null}
                      <h1 className="max-w-[13ch] break-words font-heading text-[clamp(3rem,7.5vw,7.3rem)] font-medium leading-[0.88] tracking-[-0.06em] [overflow-wrap:anywhere]">{block.title}{block.highlight ? <> <mark className="bg-transparent italic text-primary-strong">{block.highlight}</mark></> : null}</h1>
                      <ThreadRule className="h-3 w-52 text-primary/65" />
                      {block.lead ? <p className="max-w-[58ch] text-[clamp(1.05rem,1.5vw,1.25rem)] font-medium leading-[1.7] text-foreground">{block.lead}</p> : null}
                      <div className="flex flex-wrap gap-3">
                        {primary ? <Button asChild size="lg"><Link href={primary.href} target={primary.newTab ? '_blank' : undefined} rel={primary.newTab ? 'noopener noreferrer' : undefined}>{primary.label}<ArrowRight size={15} aria-hidden="true" /></Link></Button> : null}
                        {secondary ? <Button asChild variant="outline" size="lg"><Link href={secondary.href} target={secondary.newTab ? '_blank' : undefined} rel={secondary.newTab ? 'noopener noreferrer' : undefined}>{secondary.label}</Link></Button> : null}
                      </div>
                    </Reveal>
                  </div>
                  {Array.isArray(block.facts) && block.facts.length > 0 ? <div className="grid border-t border-border py-3 font-mono text-xs font-semibold uppercase leading-5 tracking-[0.06em] md:grid-cols-3">{block.facts.map((fact: { id?: string; text: string }, factIndex: number) => <Reveal className={`m-0 break-words px-4 py-3 text-foreground sm:px-6 lg:px-8 ${factIndex ? 'border-t border-border md:border-l md:border-t-0' : ''}`} key={fact.id || fact.text}>{fact.text}</Reveal>)}</div> : null}
                </div>
              </section>
            );
          }
          case 'content':
            return (
              <section className={`${pageTightSection} ${bandFor(index)}`} key={block.id || index}>
                <div className={pageWrap}>
                  {block.eyebrow || block.heading ? <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-6"><div>{block.eyebrow ? <span className={pageLabel}>{block.eyebrow}</span> : null}{block.heading ? <h2 className="mt-3 break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-tight tracking-tight [overflow-wrap:anywhere]">{block.heading}</h2> : null}</div></Reveal> : null}
                  <Reveal><div className="max-w-[68ch] text-base leading-[1.75] [&_h2]:mb-[0.7em] [&_h2]:mt-[2.2em] [&_h2]:font-heading [&_h2]:text-[clamp(1.6rem,2.6vw,2.3rem)] [&_h2]:font-medium [&_h2]:tracking-tight [&_h2:first-child]:mt-0 [&_li]:relative [&_li]:pl-6 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.68em] [&_li]:before:size-[7px] [&_li]:before:bg-primary [&_li]:before:content-[''] [&_ul]:mb-5 [&_ul]:grid [&_ul]:list-none [&_ul]:gap-2.5 [&_a]:font-medium [&_a]:text-primary-strong [&_a]:underline [&_a]:underline-offset-2"><RichText data={block.content} /></div></Reveal>
                </div>
              </section>
            );
          case 'cta':
            return (
              <CtaBand
                key={block.id || index}
                title={block.title}
                text={block.text}
                primaryLink={block.primaryLink ?? legacyCmsLink(block.primaryHref, block.primaryLabel)}
                secondaryLink={block.secondaryLink ?? legacyCmsLink(block.secondaryHref, block.secondaryLabel)}
              />
            );
          case 'testimonials':
            return <TestimonialsSection key={block.id || index} draft={draft} showEmpty={ownCollection === 'testimonials'} limit={Number(block.limit || 12)} paginate={ownCollection === 'testimonials'} />;
          case 'cardGrid':
            return <CardGrid key={block.id || index} block={block} draft={draft} showEmpty={ownCollection === block.source} tone={bandFor(index)} isHome={isHome} />;
          case 'form':
            return <FormBlock key={block.id || index} block={block} tone={bandFor(index)} />;
          case 'legal':
            return (
              <section className={`${pageTightSection} ${bandFor(index)}`} key={block.id || index}>
                <div className={pageWrap}><Reveal className="max-w-[68ch] text-base leading-[1.75] [&_h2]:mb-[0.7em] [&_h2]:mt-[2.2em] [&_h2]:font-heading [&_h2]:text-[clamp(1.6rem,2.6vw,2.3rem)] [&_h2]:font-medium [&_h2]:tracking-tight [&_h2:first-child]:mt-0 [&_li]:relative [&_li]:pl-6 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.68em] [&_li]:before:size-[7px] [&_li]:before:bg-primary [&_li]:before:content-[''] [&_ul]:mb-5 [&_ul]:grid [&_ul]:list-none [&_ul]:gap-2.5">{(block.sections || []).map((section: any) => (
                  <div key={section.id || section.heading}><h2>{section.heading}</h2>{(section.paragraphs || []).map((row: any) => <p key={row.id}>{row.text}</p>)}{(section.bullets || []).length ? <ul>{section.bullets.map((row: any) => <li key={row.id}>{row.text}</li>)}</ul> : null}</div>
                ))}</Reveal></div>
              </section>
            );
          default:
            return null;
        }
      })}
      {pagePath === '/contact' ? <ContactMap address={settings?.map?.address} /> : null}
    </>
  );
}

async function CardGrid({
  block,
  draft,
  showEmpty,
  tone,
  isHome,
}: {
  block: any;
  draft: boolean;
  showEmpty: boolean;
  tone: string;
  isHome: boolean;
}) {
  const limit = Number(block.limit || 6);
  const heading = (action?: ReactNode) =>
    block.eyebrow || block.heading ? (
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          {block.eyebrow ? <span className={pageLabel}>{block.eyebrow}</span> : null}
          {block.heading ? <h2 className="mt-3 break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-tight tracking-[-0.04em] [overflow-wrap:anywhere]">{block.heading}</h2> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </Reveal>
    ) : null;
  if (block.source === 'services') {
    const services = await getCmsServices(draft);
    const items = services.slice(0, limit);
    const action = isHome ? <SectionViewMore href="/services" label="View all services" /> : undefined;
    if (!items.length) {
      if (!showEmpty) return null;
      return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<EmptyState title="No services yet" description="Published services will appear here." /></div></section>;
    }
    return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<Grid columns={3}>{items.map((item) => <ServiceCard key={item.slug} service={item} />)}</Grid></div></section>;
  }
  if (block.source === 'projects') {
    const projects = await getCmsProjects(draft);
    const items = projects.slice(0, limit);
    const action = isHome ? <SectionViewMore href="/our-work" label="View all work" /> : undefined;
    if (!items.length) {
      if (!showEmpty) return null;
      return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<EmptyState title="No projects yet" description="Published projects will appear here." /></div></section>;
    }
    if (limit > 3) return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<WorkBrowser projects={items} /></div></section>;
    return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<Grid columns={3}>{items.map((item) => <ProjectCard key={item.slug} project={item} />)}</Grid></div></section>;
  }
  if (block.source === 'newsletter') {
    const newsletters = await getCmsNewsletters(draft);
    const items = newsletters.slice(0, limit);
    if (!items.length) return null;
    const action = isHome ? <SectionViewMore href="/newsletters" label="View all notes" /> : undefined;
    return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<Grid columns={3}>{items.map((item) => <NewsletterCard key={item.slug} newsletter={item} />)}</Grid></div></section>;
  }
  if (block.source === 'faqs') {
    const groups = await getCmsFaqGroups(draft);
    const allItems = groups.flatMap((group) => group.items);
    const action = isHome ? <SectionViewMore href="/faq" label="View all FAQs" /> : undefined;
    if (!allItems.length) {
      if (!showEmpty) return null;
      return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<EmptyState title="No FAQs yet" description="Published questions and answers will appear here." /></div></section>;
    }
    if (isHome) {
      return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading(action)}<FaqAccordion items={faqPreviewItems(groups, limit)} /></div></section>;
    }
    return <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading()}<div className="grid gap-10">{groups.map((group) => <div key={group.title}><Reveal><h3 className="mb-5 font-heading text-[clamp(1.25rem,2.4vw,1.8rem)] font-medium">{group.title}</h3></Reveal><FaqAccordion items={group.items} /></div>)}</div></div></section>;
  }
  if (block.source === 'testimonials') return <TestimonialsSection draft={draft} showEmpty={showEmpty} limit={limit} paginate={showEmpty} showViewMore={isHome} />;
  return (
    <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}>{heading()}<Grid columns={3}>{(block.cards || []).map((card: any) => {
      const link = resolveLink(card.link) ?? legacyLink(card.href, card.title);
      return (
      <Reveal className="h-full" key={card.id || card.title}>
        {link ? (
          <Link className="group block h-full min-w-0 rounded-[1.75rem] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={link.href} target={link.newTab ? '_blank' : undefined} rel={link.newTab ? 'noopener noreferrer' : undefined}>
            <Card className={`${siteCardClass} ${siteCardLiftClass} flex h-full flex-col gap-4 p-6`}>
              <span className="font-mono text-xs font-semibold tracking-[0.04em] text-primary-strong">{card.number}</span>
              <h3 className="break-words font-heading text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight tracking-tight transition-colors duration-200 group-hover:text-primary-strong [overflow-wrap:anywhere]">{card.title}</h3>
              <p className="break-words text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{card.description}</p>
            </Card>
          </Link>
        ) : (
          <Card className={`${siteCardClass} ${siteCardHoverClass} flex h-full flex-col gap-4 p-6`}>
            <span className="font-mono text-xs font-semibold tracking-[0.04em] text-primary-strong">{card.number}</span>
            <h3 className="break-words font-heading text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight tracking-tight [overflow-wrap:anywhere]">{card.title}</h3>
            <p className="break-words text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{card.description}</p>
          </Card>
        )}
      </Reveal>
      );
    })}</Grid></div></section>
  );
}

async function FormBlock({ block, tone }: { block: any; tone: string }) {
  const form = typeof block.form === 'object' ? block.form : null;
  if (!form) return null;
  return (
    <section className={`${pageTightSection} ${tone}`}><div className={pageWrap}><div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[0.8fr_1.2fr]"><Card className={`${siteCardClass} h-full overflow-hidden p-0`}><PageHeader label={block.eyebrow || 'Form'} title={block.heading || form.title} lead={richTextToText(block.description)} className="h-full border-0 bg-transparent !py-6 md:!py-8" /></Card><PayloadForm form={form} /></div></div></section>
  );
}
