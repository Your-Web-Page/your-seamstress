'use client';

/**
 * Slide-over mobile navigation drawer component with accordion sub-menus
 * and optional call-to-action button.
 */

import Link from 'next/link';
import { Menu } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button, buttonVariants } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ThreadRule } from '@/components/layout/ThreadRule';
import { cn } from '@/lib/utils';
import type { ResolvedLink } from '@/lib/routing/links';
import { isSectionActive, type NavItem } from '@/components/site-header/nav';

/** Props for the `MobileNav` component. */
type MobileNavProps = {
  brand: string;
  ctaLink?: ResolvedLink | null;
  items: NavItem[];
  onNavigate: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  pathname: string;
};

/** Slide-over mobile navigation drawer with accordion sub-menus. */
export function MobileNav({
  brand,
  ctaLink,
  items,
  onNavigate,
  onOpenChange,
  open,
  pathname,
}: MobileNavProps) {
  return (
            <Sheet open={open} onOpenChange={onOpenChange}>
              <Button
                asChild
                variant="outline"
                size="icon"
                className="lg:hidden"
                aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              >
                <SheetTrigger>
                  <Menu aria-hidden="true" />
                </SheetTrigger>
              </Button>
              <SheetContent
                side="bottom"
                className="mobile-nav-sheet"
                style={{
                  left: 'max(0.75rem, calc((100vw - 34rem) / 2))',
                  right: 'max(0.75rem, calc((100vw - 34rem) / 2))',
                  bottom: 'max(0.75rem, env(safe-area-inset-bottom))',
                }}
              >
                <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-border/80" aria-hidden="true" />
                <SheetHeader className="mobile-nav-sheet-header">
                  <p className="font-mono text-label font-semibold uppercase tracking-[0.16em] text-primary-strong">
                    Menu
                  </p>
                  <SheetTitle className="mt-1 break-words [overflow-wrap:anywhere]">{brand}</SheetTitle>
                  <SheetDescription className="sr-only">Explore our gallery and services.</SheetDescription>
                  <ThreadRule className="mt-3 h-2 w-32 text-primary/55" />
                </SheetHeader>
                <nav aria-label="Mobile primary" className="min-h-0 overflow-y-auto px-3 py-3">
                  <ul className="m-0 grid list-none gap-2 p-0">
                    {items.map(({ id, link, children, dropdown }) => {
                      const active = isSectionActive(pathname, link.href);
                      const ctaLabel = dropdown.ctaLabel?.trim() || link.label;

                      if (children.length > 0) {
                        return (
                          <li key={id || link.href}>
                            <Accordion type="single" collapsible className="mobile-nav-accordion w-full">
                              <AccordionItem value={id || link.href}>
                                <AccordionTrigger
                                  aria-current={active ? 'page' : undefined}
                                  className={cn(buttonVariants({ variant: 'outline' }), 'mobile-nav-button justify-between')}
                                >
                                  {link.label}
                                </AccordionTrigger>
                                <AccordionContent>
                                  <ul className="grid list-none gap-1 p-0 pt-3">
                                    <li>
                                      <Button
                                        asChild
                                        variant="outline"
                                        className="mobile-nav-button"
                                        aria-current={pathname === link.href ? 'page' : undefined}
                                      >
                                        <Link
                                          href={link.href}
                                          target={link.newTab ? '_blank' : undefined}
                                          rel={link.newTab ? 'noopener noreferrer' : undefined}
                                          onClick={() => onNavigate()}
                                        >
                                          {ctaLabel}
                                        </Link>
                                      </Button>
                                    </li>
                                    {children.map(({ id: childId, link: child }) => {
                                      const childIsActive = pathname === child.href;
                                      return (
                                        <li key={childId || child.href}>
                                          <Button
                                            asChild
                                            variant="outline"
                                            className="mobile-nav-button"
                                            aria-current={childIsActive ? 'page' : undefined}
                                          >
                                            <Link
                                              href={child.href}
                                              target={child.newTab ? '_blank' : undefined}
                                              rel={child.newTab ? 'noopener noreferrer' : undefined}
                                              onClick={() => onNavigate()}
                                            >
                                              {child.label}
                                            </Link>
                                          </Button>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          </li>
                        );
                      }

                      return (
                        <li key={id || link.href}>
                          <Button
                            asChild
                            variant="outline"
                            className="mobile-nav-button"
                            aria-current={active ? 'page' : undefined}
                          >
                            <Link
                              href={link.href}
                              target={link.newTab ? '_blank' : undefined}
                              rel={link.newTab ? 'noopener noreferrer' : undefined}
                              onClick={() => onNavigate()}
                            >
                              {link.label}
                            </Link>
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
                {ctaLink ? (
                  <div className="mt-auto grid gap-2 border-t border-border/70 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                    <Button asChild>
                      <Link
                        href={ctaLink.href}
                        target={ctaLink.newTab ? '_blank' : undefined}
                        rel={ctaLink.newTab ? 'noopener noreferrer' : undefined}
                        onClick={() => onNavigate()}
                      >
                        {ctaLink.label}
                      </Link>
                    </Button>
                  </div>
                ) : null}
              </SheetContent>
            </Sheet>

  );
}
