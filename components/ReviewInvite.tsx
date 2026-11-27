import { ArrowUpRight, ChevronDown, Star } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { COMPANY, resolveSocialLinks } from '@/data/company';
import { getCmsSettings } from '@/lib/cms';
import { Reveal } from './Reveal';

const stars = [0, 1, 2, 3, 4];

export async function ReviewInvite() {
  const settings = await getCmsSettings();
  const social = resolveSocialLinks(settings?.social);
  const reviewLinks = [
    { label: 'Google', href: COMPANY.reviews.google },
    { label: 'Facebook', href: social.find((link) => link.key === 'facebook')?.href },
    { label: 'Yelp', href: social.find((link) => link.key === 'yelp')?.href },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));
  if (!reviewLinks.length) return null;

  return (
    <section className="theme-band-rose relative overflow-hidden border-b border-border text-foreground">
      <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 md:py-10 lg:px-11 lg:py-14">
        <Reveal>
          <Card className="relative isolate grid gap-8 overflow-hidden p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:p-12">
            <Reveal className="relative min-w-0">
              <div className="mb-4 flex items-center gap-1 text-primary-strong" aria-hidden="true">
                {stars.map((star) => (
                  <Star className="size-4" fill="currentColor" key={star} strokeWidth={0} />
                ))}
              </div>
              <p className="mb-3 font-mono text-label font-semibold uppercase leading-5 tracking-[0.12em] text-primary-strong">
                Reviews
              </p>
              <h2 className="mb-5 max-w-[22ch] break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-[0.98] tracking-[-0.045em] [overflow-wrap:anywhere]">
                Happy with your fitting? Tell Charlottetown.
              </h2>
              <p className="max-w-[60ch] break-words leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                A short review on Google, Facebook or Yelp helps neighbours find a tailor they can trust — and helps us keep improving.
              </p>
            </Reveal>
            <Reveal className="relative flex min-w-0 flex-col items-start gap-3 lg:items-end">
              <div className="flex flex-wrap gap-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="lg">
                      <Star aria-hidden="true" className="size-4" fill="currentColor" strokeWidth={0} />
                      <span>Leave a review</span>
                      <ChevronDown size={15} strokeWidth={2.5} aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    {reviewLinks.map((link) => (
                      <DropdownMenuItem asChild key={link.label}>
                        <a
                          className="flex w-full items-center justify-between gap-3"
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden="true" />
                        </a>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button asChild variant="outline" size="lg">
                  <Link href="/contact">Book another appointment</Link>
                </Button>
              </div>
              <p className="break-words font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground [overflow-wrap:anywhere]">
                Takes less than a minute
              </p>
            </Reveal>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
