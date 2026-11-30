/** Module for testimonials section (components/testimonials/TestimonialsSection.tsx). */
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getCmsApprovedTestimonials } from '@your-web-page/yourweb-core/lib/cms';
import { EmptyState } from '@/components/layout/EmptyState';
import { Grid } from '@/components/layout/Grid';
import { Reveal } from '@/components/layout/Reveal';
import { TestimonialCard } from '@/components/testimonials/TestimonialCard';
import { TestimonialsBrowser } from '@/components/testimonials/TestimonialsBrowser';
import { ThreadRule } from '@/components/layout/ThreadRule';

/** Server section rendering approved testimonials as either a curated grid or a paginated browser. */
export async function TestimonialsSection({
  draft = false,
  showEmpty = false,
  eyebrow,
  heading,
  limit,
  paginate = false,
  selectedIds = [],
  showViewMore = false,
  sectionLabel = 'Testimonials',
  viewMoreHref,
}: {
  draft?: boolean;
  showEmpty?: boolean;
  eyebrow?: string | null;
  heading?: string | null;
  limit?: number;
  paginate?: boolean;
  /** Restrict the section to these testimonial documents, in this order. */
  selectedIds?: string[];
  showViewMore?: boolean;
  /** Public label from Settings, used for the view-all button. */
  sectionLabel?: string;
  /** Configured section URL, used for the view-all button. */
  viewMoreHref?: string;
}) {
  const allApproved = await getCmsApprovedTestimonials(draft);
  const approvedAll = selectedIds.length
    ? selectedIds.flatMap((id) => {
        const item = allApproved.find((testimonial) => testimonial.docId === id);
        return item ? [item] : [];
      })
    : allApproved;
  // Pagination is the limit for the listing page; a block limit would silently
  // hide testimonials that should appear on later pages. A hand-picked list is
  // already the complete selection, so the limit does not trim it either.
  const approved =
    !paginate && !selectedIds.length && typeof limit === 'number'
      ? approvedAll.slice(0, limit)
      : approvedAll;
  if (!approved.length && !showEmpty) return null;
  const hasMore = showViewMore && approvedAll.length > approved.length;

  return (
    <section className="theme-band-testimonials relative isolate overflow-hidden border-b border-border text-foreground" aria-labelledby="testimonials-heading">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 border-l border-primary/10 [background-image:linear-gradient(90deg,transparent_49%,var(--border)_50%,transparent_51%)] [background-size:24px_24px]" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-[1360px] px-4 py-10 sm:px-6 md:py-14 lg:py-20 lg:px-11">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            {eyebrow ? <span className="mb-3 block font-mono text-label font-semibold uppercase leading-5 tracking-[0.1em] text-primary-strong">{eyebrow}</span> : null}
            {heading ? <h2 id="testimonials-heading" className="break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-[0.98] tracking-[-0.045em] [overflow-wrap:anywhere]">{heading}</h2> : null}
            <ThreadRule className="mt-4 h-3 w-44 text-primary/65" />
          </div>
          {hasMore && viewMoreHref ? (
            <Button asChild variant="outline" size="sm">
              <Link href={viewMoreHref}>
                View all {sectionLabel.toLowerCase()}
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </Button>
          ) : null}
        </Reveal>
        {approved.length ? (
          paginate ? (
            <TestimonialsBrowser testimonials={approved} />
          ) : (
            <Grid className="testimonials-grid" columns={3}>
              {approved.map((item) => (
                <Reveal className="h-full" key={item.id}>
                  <TestimonialCard item={item} />
                </Reveal>
              ))}
            </Grid>
          )
        ) : showEmpty ? (
          <EmptyState title="No testimonials yet" description="Approved client testimonials will appear here." />
        ) : null}
      </div>
    </section>
  );
}
