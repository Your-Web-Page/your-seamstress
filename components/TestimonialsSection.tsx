import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getCmsApprovedTestimonials } from '@/lib/cms';
import { EmptyState } from './EmptyState';
import { Grid } from './Grid';
import { Reveal } from './Reveal';
import { ThreadRule } from './ThreadRule';
import { siteCardClass, siteCardHoverClass } from './siteStyles';

export async function TestimonialsSection({
  draft = false,
  showEmpty = false,
  limit,
  showViewMore = false,
}: {
  draft?: boolean;
  showEmpty?: boolean;
  limit?: number;
  showViewMore?: boolean;
}) {
  const approvedAll = await getCmsApprovedTestimonials(draft);
  if (!approvedAll.length && !showEmpty) return null;
  const approved = typeof limit === 'number' ? approvedAll.slice(0, limit) : approvedAll;
  const hasMore = showViewMore && approvedAll.length > approved.length;

  return (
    <section className="theme-band-testimonials relative isolate overflow-hidden border-b border-border text-foreground" aria-labelledby="testimonials-heading">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 border-l border-primary/10 [background-image:linear-gradient(90deg,transparent_49%,var(--border)_50%,transparent_51%)] [background-size:24px_24px]" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-[1360px] px-4 py-10 sm:px-6 md:py-14 lg:py-20 lg:px-11">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="mb-3 block font-mono text-xs font-semibold uppercase leading-5 tracking-[0.1em] text-primary-strong">What clients say</span>
            <h2 id="testimonials-heading" className="break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-[0.98] tracking-[-0.045em] [overflow-wrap:anywhere]">In their words</h2>
            <ThreadRule className="mt-4 h-3 w-44 text-primary/65" />
          </div>
          {hasMore ? (
            <Button asChild variant="outline" size="sm">
              <Link href="/testimonials">
                View all testimonials
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </Button>
          ) : null}
        </Reveal>
        {approved.length ? (
          <Grid columns={3}>
            {approved.map((item) => (
              <Reveal className="h-full" key={item.id}>
                <Card className={`${siteCardClass} ${siteCardHoverClass} flex h-full flex-col gap-5 p-6`}>
                  <span className="grid size-11 place-items-center rounded-full bg-primary/10 font-heading text-4xl leading-none text-primary-strong" aria-hidden="true">“</span>
                  <blockquote className="break-words font-heading text-xl leading-snug [overflow-wrap:anywhere]">{item.quote}</blockquote>
                  <div className="mt-auto border-t border-border/60 pt-4 text-sm leading-relaxed text-muted-foreground">
                    <b className="mb-1 block font-sans text-xs font-semibold uppercase tracking-wide text-foreground">{item.authorName}</b>
                    {item.roleAndCompany}<br />{item.location}
                  </div>
                </Card>
              </Reveal>
            ))}
          </Grid>
        ) : (
          <EmptyState title="No testimonials yet" description="Approved client testimonials will appear here." />
        )}
      </div>
    </section>
  );
}
