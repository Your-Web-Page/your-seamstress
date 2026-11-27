import type { ReactNode } from 'react';
import { AutoLinkText } from './AutoLinkText';
import { LexicalContent } from './LexicalContent';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';
import { FactStrip, type Fact } from './FactStrip';
import { Reveal } from './Reveal';
import { normalizeThreadCopy } from '@/lib/links';

interface PageHeaderProps {
  label: string;
  title: string;
  lead?: string;
  /** Rich version of `lead`; falls back to the plain string. */
  leadContent?: unknown;
  highlight?: string;
  breadcrumbs?: BreadcrumbItem[];
  preTitle?: ReactNode;
  actions?: ReactNode;
  facts?: Fact[];
  children?: ReactNode;
  className?: string;
}

/**
 * The single header used by every non-home page. It deliberately has no
 * background grid, stitch line or decorative thread artwork so listing pages,
 * details, the gallery and the FAQ all share the same frame.
 */
export function PageHeader({
  label,
  title,
  lead,
  leadContent,
  highlight,
  breadcrumbs,
  preTitle,
  actions,
  facts,
  children,
  className = '',
}: PageHeaderProps) {
  const normalizedTitle = normalizeThreadCopy(title);
  const normalizedLead = normalizeThreadCopy(lead);
  const normalizedHighlight = normalizeThreadCopy(highlight);

  return (
    <section className={`theme-page-header relative isolate overflow-hidden border-b border-border py-8 text-foreground md:py-10 lg:py-14 ${className}`.trim()}>
      <Reveal className="relative mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
        {breadcrumbs?.length ? <Breadcrumbs items={breadcrumbs} /> : null}
        {preTitle}
        <div className="w-full">
          {label ? <p className="mb-4 font-mono text-label font-semibold uppercase leading-5 tracking-[0.12em] text-primary-strong [overflow-wrap:anywhere]">{normalizeThreadCopy(label)}</p> : null}
          <h1 className="my-4 max-w-none break-words font-heading text-[clamp(3rem,7.5vw,7.3rem)] font-medium leading-[0.88] tracking-[-0.06em] [overflow-wrap:anywhere]">
            {normalizedTitle}
            {normalizedHighlight ? <> <mark className="bg-transparent italic text-primary-strong">{normalizedHighlight}</mark></> : null}
          </h1>
          {normalizedLead ? (
            leadContent ? (
              <LexicalContent data={leadContent} className="max-w-[58ch] text-[clamp(1.05rem,1.5vw,1.25rem)] font-medium leading-[1.7] text-foreground" />
            ) : (
              <p className="max-w-[58ch] text-[clamp(1.05rem,1.5vw,1.25rem)] font-medium leading-[1.7] text-foreground">
                <AutoLinkText text={normalizedLead} />
              </p>
            )
          ) : null}
          {children}
          {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
          <FactStrip facts={facts} className="mt-8" />
        </div>
      </Reveal>
    </section>
  );
}
