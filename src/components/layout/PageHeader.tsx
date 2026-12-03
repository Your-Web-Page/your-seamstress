/** Module for page header (components/layout/PageHeader.tsx). */
import type { ReactNode } from 'react';
import type { EditableAttributes } from '@your-web-page/yourweb-core/visual-editor';
import { LexicalContent } from '@/components/content/LexicalContent';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/layout/Breadcrumbs';
import { FactStrip, type Fact } from '@/components/content/FactStrip';
import { Reveal } from '@/components/layout/Reveal';

/** PageHeaderProps interface. */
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
  /** Preview-only attributes that make one part of the header click-to-edit. */
  fieldAttributes?: {
    label?: EditableAttributes;
    title?: EditableAttributes;
    highlight?: EditableAttributes;
    lead?: EditableAttributes;
    facts?: EditableAttributes;
  };
  children?: ReactNode;
  className?: string;
}

/**
 * The single header used by every non-home page. It deliberately has no
 * background grid, stitch line or decorative thread artwork so listing pages,
 * details, the Projects index and the FAQ all share the same frame.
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
  fieldAttributes,
  children,
  className = '',
}: PageHeaderProps) {
  const normalizedTitle = title;
  const normalizedLead = lead;
  const normalizedHighlight = highlight;

  return (
    <section className={`theme-page-header relative isolate overflow-hidden border-b border-border py-8 text-foreground md:py-10 lg:py-14 ${className}`.trim()}>
      <Reveal className="relative mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11">
        {breadcrumbs?.length ? <Breadcrumbs items={breadcrumbs} /> : null}
        {preTitle}
        <div className="w-full">
          {label ? <p {...fieldAttributes?.label} className="mb-4 font-mono text-label font-semibold uppercase leading-5 tracking-[0.12em] text-primary-strong [overflow-wrap:anywhere]">{label}</p> : null}
          <h1 {...fieldAttributes?.title} className="my-4 max-w-none break-words font-heading text-[clamp(3rem,7.5vw,7.3rem)] font-medium leading-[0.88] tracking-[-0.06em] [overflow-wrap:anywhere]">
            {normalizedTitle}
            {normalizedHighlight ? <> <mark {...fieldAttributes?.highlight} className="bg-transparent italic text-primary-strong">{normalizedHighlight}</mark></> : null}
          </h1>
          {normalizedLead ? (
            <div {...fieldAttributes?.lead}>
              {leadContent ? (
                <LexicalContent data={leadContent} className="max-w-[58ch] text-[clamp(1.05rem,1.5vw,1.25rem)] font-medium leading-[1.7] text-foreground" />
              ) : (
                <p className="max-w-[58ch] whitespace-pre-line text-[clamp(1.05rem,1.5vw,1.25rem)] font-medium leading-[1.7] text-foreground">
                  {normalizedLead}
                </p>
              )}
            </div>
          ) : null}
          {children}
          {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
          <FactStrip facts={facts} className="mt-8" attributes={fieldAttributes?.facts} />
        </div>
      </Reveal>
    </section>
  );
}
