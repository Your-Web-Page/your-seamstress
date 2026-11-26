import { Card } from '@/components/ui/card';
import type { Testimonial } from '@/lib/cms/types';
import { siteCardClass, siteCardHoverClass } from './siteStyles';

export function TestimonialCard({ item }: { item: Testimonial }) {
  return (
    <Card className={`${siteCardClass} ${siteCardHoverClass} flex h-full flex-col gap-5 p-6`}>
      <span className="grid size-11 place-items-center rounded-full bg-primary/10 font-heading text-4xl leading-none text-primary-strong" aria-hidden="true">
        “
      </span>
      <blockquote className="break-words font-heading text-xl leading-snug [overflow-wrap:anywhere]">{item.quote}</blockquote>
      <div className="mt-auto border-t border-border/60 pt-4 text-sm leading-relaxed text-muted-foreground">
        <b className="mb-1 block font-sans text-xs font-semibold uppercase tracking-wide text-foreground">{item.authorName}</b>
        {item.roleAndCompany}<br />{item.location}
      </div>
    </Card>
  );
}
