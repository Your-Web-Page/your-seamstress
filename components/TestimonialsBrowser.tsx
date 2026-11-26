'use client';

import { useRef, useState } from 'react';
import type { Testimonial } from '@/lib/cms/types';
import { Grid } from './Grid';
import { Pagination } from './Pagination';
import { Reveal } from './Reveal';
import { TestimonialCard } from './TestimonialCard';

const TESTIMONIALS_PER_PAGE = 3;

export function TestimonialsBrowser({ testimonials }: { testimonials: Testimonial[] }) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(testimonials.length / TESTIMONIALS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * TESTIMONIALS_PER_PAGE;
  const pageItems = testimonials.slice(pageStart, pageStart + TESTIMONIALS_PER_PAGE);

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > pageCount || nextPage === currentPage) return;
    setPage(nextPage);
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div ref={resultsRef}>
      <Grid columns={3}>
        {pageItems.map((item) => (
          <Reveal className="h-full" key={item.id}>
            <TestimonialCard item={item} />
          </Reveal>
        ))}
      </Grid>
      <Pagination
        currentPage={currentPage}
        itemLabel="testimonial"
        label="Testimonials pagination"
        onPageChange={goToPage}
        pageCount={pageCount}
        pageSize={TESTIMONIALS_PER_PAGE}
        totalItems={testimonials.length}
      />
    </div>
  );
}
