/** Module for testimonial card (components/testimonials/TestimonialCard.tsx). */
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import type { Testimonial } from '@your-web-page/yourweb-core/lib/cms/types';

/** Card displaying a client testimonial quote, author name, location, and optional source badge. */
export function TestimonialCard({ item }: { item: Testimonial }) {
  return (
    <Card className="h-full">
      <CardContent className="flex flex-1 flex-col gap-5">
        <span
          className="grid size-11 place-items-center rounded-full bg-primary/10 font-heading text-4xl leading-none text-primary-strong"
          aria-hidden="true"
        >
          “
        </span>
        <blockquote className="break-words whitespace-pre-line font-heading text-xl leading-snug [overflow-wrap:anywhere]">
          {item.quote}
        </blockquote>
      </CardContent>
      <CardFooter className="mt-auto items-start justify-between gap-3">
        <div className="min-w-0 break-words text-copy leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
          <b className="mb-1 block font-sans text-label font-semibold uppercase tracking-wide text-foreground">
            {item.authorName}
          </b>
          {item.location}
        </div>
        {item.source ? (
          <Badge className="shrink-0" variant="secondary">
            {item.source.name}
          </Badge>
        ) : null}
      </CardFooter>
    </Card>
  );
}
