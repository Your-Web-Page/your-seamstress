'use client';

/** Module for testimonials browser (components/testimonials/TestimonialsBrowser.tsx). */

import { useMemo, useRef, useState } from 'react';
import type { Testimonial } from '@abdulmalik813/yourweb-core/lib/cms/types';
import { ContentFilters } from '@/components/filters/ContentFilters';
import { Grid } from '@/components/layout/Grid';
import { Pagination } from '@/components/filters/Pagination';
import { Reveal } from '@/components/layout/Reveal';
import { TestimonialCard } from '@/components/testimonials/TestimonialCard';

const TESTIMONIALS_PER_PAGE = 12;

/** Interactive testimonials browser with source-platform filter tabs and pagination. */
export function TestimonialsBrowser({ testimonials }: { testimonials: Testimonial[] }) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const [activeSource, setActiveSource] = useState('all');

  const tabOptions = useMemo(() => {
    const sources = new Map<string, { id: string; name: string; sortOrder: number }>();
    for (const testimonial of testimonials) {
      if (!testimonial.source) continue;
      sources.set(testimonial.source.id, {
        id: testimonial.source.id,
        name: testimonial.source.name,
        sortOrder: testimonial.source.sortOrder,
      });
    }

    return [
      { value: 'all', label: 'All', items: testimonials },
      ...[...sources.values()]
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
        .map((source) => ({
          // Keep the stable id separate from the label so a source name can
          // never collide with the All filter.
          value: `source-${source.id}`,
          label: source.name,
          items: testimonials.filter((item) => item.source?.id === source.id),
        })),
    ];
  }, [testimonials]);

  const currentTab = tabOptions.find((tab) => tab.value === activeSource) ?? tabOptions[0];
  const pageCount = Math.max(1, Math.ceil(currentTab.items.length / TESTIMONIALS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * TESTIMONIALS_PER_PAGE;
  const pageItems = currentTab.items.slice(pageStart, pageStart + TESTIMONIALS_PER_PAGE);

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > pageCount || nextPage === currentPage) return;
    setPage(nextPage);
    const results = resultsRef.current;
    if (!results) return;
    // scrollIntoView and smooth scrolling are no-ops under this layout's
    // overflow: clip, so scroll explicitly and clear the sticky header.
    const header = document.querySelector<HTMLElement>('header');
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    const top = results.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  };

  const changeSource = (value: string) => {
    setActiveSource(value);
    setPage(1);
  };

  return (
    <div ref={resultsRef}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <ContentFilters
          options={tabOptions.map((tab) => tab.value)}
          value={currentTab.value}
          getLabel={(value) => tabOptions.find((tab) => tab.value === value)?.label ?? value}
          label="Filter testimonials by source"
          onChange={changeSource}
        />
        <span
          aria-live="polite"
          className="font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground"
        >
          {currentTab.items.length} {currentTab.items.length === 1 ? 'testimonial' : 'testimonials'}
        </span>
      </div>
      <Grid className="testimonials-grid" columns={3}>
        {pageItems.map((item) => (
          <Reveal className="h-full" key={item.id}>
            <TestimonialCard item={item} />
          </Reveal>
        ))}
      </Grid>
      <Pagination
        currentPage={currentPage}
        itemLabel="testimonial"
        label={`${currentTab.label} testimonials pagination`}
        onPageChange={goToPage}
        pageCount={pageCount}
        pageSize={TESTIMONIALS_PER_PAGE}
        totalItems={currentTab.items.length}
      />
    </div>
  );
}
