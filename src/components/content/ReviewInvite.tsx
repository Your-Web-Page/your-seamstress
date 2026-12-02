/** Review invitation callout card with a dropdown of external review platform links. */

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
import type { ContentRoutes } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { lexicalValue } from '@your-web-page/yourweb-core/lib/lexical/text';
import { linkLabelText, resolveLink, type ResolvedLink } from '@your-web-page/yourweb-core/lib/routing/links';
import { InlineLexicalContent, LexicalContent } from '@/components/content/LexicalContent';
import { Reveal } from '@/components/layout/Reveal';

const stars = [0, 1, 2, 3, 4];

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** Callout card inviting satisfied clients to leave a review on external platforms. */
export function ReviewInvite({ block, routes }: { block: any; routes: ContentRoutes }) {
  const reviewLinks: ResolvedLink[] = (
    Array.isArray(block?.links) ? block.links : []
  ).flatMap((item: any) => {
    const link = resolveLink(item?.link, '', routes);
    return link ? [link] : [];
  });

  const eyebrow = linkLabelText(block?.eyebrow);
  const heading = linkLabelText(block?.heading);
  const description = linkLabelText(block?.description);
  const buttonLabel = text(block?.buttonLabel);
  const note = text(block?.note);
  const secondary = resolveLink(block?.secondaryLink, '', routes);

  if (!heading || !description || !buttonLabel || !reviewLinks.length) return null;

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
              {eyebrow ? (
                <p className="mb-3 font-mono text-label font-semibold uppercase leading-5 tracking-[0.12em] text-primary-strong">
                  {lexicalValue(block?.eyebrow) ? <InlineLexicalContent data={block.eyebrow} /> : eyebrow}
                </p>
              ) : null}
              <h2 className="mb-5 max-w-[22ch] break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-[0.98] tracking-[-0.045em] [overflow-wrap:anywhere]">
                {lexicalValue(block?.heading) ? <InlineLexicalContent data={block.heading} /> : heading}
              </h2>
              {lexicalValue(block?.description) ? (
                <LexicalContent
                  data={block.description}
                  className="max-w-[60ch] break-words leading-relaxed text-muted-foreground [overflow-wrap:anywhere] [&_p]:m-0 [&_p+p]:mt-3"
                />
              ) : (
                <p className="max-w-[60ch] break-words whitespace-pre-line leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                  {description}
                </p>
              )}
            </Reveal>
            <Reveal className="relative flex w-full min-w-0 flex-col items-stretch gap-3 sm:items-start lg:w-auto lg:items-end">
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button size="lg" className="w-full justify-between sm:w-auto sm:justify-center">
                      <span className="flex items-center gap-1.5">
                        <Star aria-hidden="true" className="size-4" fill="currentColor" strokeWidth={0} />
                        <span>{buttonLabel}</span>
                      </span>
                      <ChevronDown size={15} strokeWidth={2.5} aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  {/* Stay below the sticky site header and keep the menu clear of
                      its strip, so opening the review links never covers the nav. */}
                  <DropdownMenuContent
                    align="end"
                    className="z-40 w-[var(--radix-dropdown-menu-trigger-width)] min-w-[var(--radix-dropdown-menu-trigger-width)]"
                    collisionPadding={{ top: 120, bottom: 16 }}
                  >
                    {reviewLinks.map((link) => (
                      <DropdownMenuItem asChild key={`${link.label}-${link.href}`}>
                        <a
                          className="flex w-full items-center justify-between gap-3"
                          href={link.href}
                          target={link.newTab ? '_blank' : undefined}
                          rel={link.newTab ? 'noopener noreferrer' : undefined}
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden="true" />
                        </a>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                {secondary ? (
                  <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                    <Link
                      href={secondary.href}
                      target={secondary.newTab ? '_blank' : undefined}
                      rel={secondary.newTab ? 'noopener noreferrer' : undefined}
                    >
                      {secondary.label}
                    </Link>
                  </Button>
                ) : null}
              </div>
              {note ? (
                <p className="break-words font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground [overflow-wrap:anywhere]">
                  {note}
                </p>
              ) : null}
            </Reveal>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
