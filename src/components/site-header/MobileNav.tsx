'use client';

/**
 * Slide-over mobile navigation drawer with native exclusive sub-menus.
 *
 * The drawer uses the native `<dialog>` element (top layer, focus trap,
 * Escape handling) instead of a Radix dialog, and `<details>` for each
 * sub-menu. Both keep the header's initial JavaScript small.
 */

import Link from 'next/link';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThreadRule } from '@/components/layout/ThreadRule';
import { cn } from '@your-web-page/yourweb-core/lib/utils';
import type { ResolvedLink } from '@your-web-page/yourweb-core/lib/routing/links';
import { isSectionActive, type NavItem } from '@/components/site-header/nav';

/** Props for the `MobileNav` component. */
type MobileNavProps = {
  brand: string;
  /** Resolved `logo-name` macro for the drawer wordmark. */
  logoName?: string;
  ctaLink?: ResolvedLink | null;
  items: NavItem[];
  onNavigate: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  pathname: string;
};

/** Slide-over mobile navigation drawer with native sub-menus. */
export function MobileNav({
  brand,
  logoName = '',
  ctaLink,
  items,
  onNavigate,
  onOpenChange,
  open,
  pathname,
}: MobileNavProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Opening one sub-menu closes the others. `toggle` does not bubble, so the
  // listener sits in the capture phase on the list that holds every <details>.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const closeOtherMenus = (event: Event) => {
      const opened = event.target;
      if (!(opened instanceof HTMLDetailsElement) || !opened.open) return;
      list.querySelectorAll<HTMLDetailsElement>('details[open]').forEach((details) => {
        if (details !== opened) details.removeAttribute('open');
      });
    };

    list.addEventListener('toggle', closeOtherMenus, true);
    return () => list.removeEventListener('toggle', closeOtherMenus, true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Crossing into the desktop header hides the burger, so an open drawer would
  // sit over the nav and keep the page's scroll locked. Close it at the same
  // 80rem (1280px) breakpoint that reveals the desktop nav.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 80rem)');
    const closeOnDesktop = () => {
      if (query.matches) onOpenChange(false);
    };
    closeOnDesktop();
    query.addEventListener('change', closeOnDesktop);
    // Some embedded browsers update the viewport without a MediaQueryList
    // change event, so re-check on resize as well.
    window.addEventListener('resize', closeOnDesktop);
    return () => {
      query.removeEventListener('change', closeOnDesktop);
      window.removeEventListener('resize', closeOnDesktop);
    };
  }, [onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="xl:hidden"
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        aria-controls="mobile-navigation"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => onOpenChange(true)}
      >
        <Menu aria-hidden="true" />
      </Button>

      <dialog
        id="mobile-navigation"
        ref={dialogRef}
        aria-labelledby="mobile-navigation-title"
        className="mobile-nav-dialog fixed inset-0 z-[100] m-0 h-full max-h-none w-full max-w-none border-0 bg-transparent p-0 text-foreground"
        onCancel={(event) => {
          event.preventDefault();
          onOpenChange(false);
        }}
        onClose={() => onOpenChange(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) onOpenChange(false);
        }}
      >
        <div
          className="mobile-nav-sheet absolute flex flex-col"
          style={{
            left: 'max(0.75rem, calc((100vw - 34rem) / 2))',
            right: 'max(0.75rem, calc((100vw - 34rem) / 2))',
            bottom: 'max(0.75rem, env(safe-area-inset-bottom))',
          }}
        >
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-3 right-3"
            onClick={() => onOpenChange(false)}
          >
            <X aria-hidden="true" />
            <span className="sr-only">Close</span>
          </Button>

          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-border/80" aria-hidden="true" />
          <div className="mobile-nav-sheet-header">
            <h2 id="mobile-navigation-title" aria-label={brand || undefined} className="mt-1 flex items-center">
              <BrandLogo name={logoName} />
            </h2>
            <ThreadRule className="mt-3 h-2 w-32 text-primary/55" />
          </div>

          <nav aria-label="Mobile primary" className="min-h-0 overflow-y-auto px-3 py-3">
            <ul ref={listRef} className="m-0 grid list-none gap-2 p-0">
              {items.map(({ id, link, children, dropdown }) => {
                const active = isSectionActive(pathname, link.href);
                const ctaLabel = dropdown.ctaLabel?.trim() || link.label;
                // Only editor-supplied copy becomes the panel header; the eyebrow
                // defaults to the section name, which the summary already shows.
                const panelEyebrow = dropdown.eyebrow?.trim();
                const panelHeading = dropdown.heading?.trim();

                if (children.length > 0) {
                  return (
                    <li key={id || link.href}>
                      <details className="mobile-nav-details group/mobile-sub w-full">
                        <summary
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            buttonVariants({ variant: 'outline' }),
                            'mobile-nav-button flex cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden',
                            'group-open/mobile-sub:border-primary/35 group-open/mobile-sub:bg-muted/55 group-open/mobile-sub:text-primary-strong',
                          )}
                        >
                          {link.label}
                          <ChevronDown
                            aria-hidden="true"
                            className="size-4 shrink-0 transition-transform group-open/mobile-sub:rotate-180"
                          />
                        </summary>
                        <div className="mt-2 ml-2.5 rounded-lg border border-border/80 border-l-2 border-l-primary/45 bg-muted/40 p-2">
                          {panelEyebrow || panelHeading ? (
                            <div className="px-1.5 pb-2 pt-1">
                              {panelEyebrow ? (
                                <p className="font-mono text-label font-semibold uppercase tracking-[0.12em] text-primary-strong">
                                  {panelEyebrow}
                                </p>
                              ) : null}
                              {panelHeading ? (
                                <p className="mt-1 font-heading text-base leading-snug tracking-tight text-foreground">
                                  {panelHeading}
                                </p>
                              ) : null}
                            </div>
                          ) : null}
                          <div className="mx-1 border-t border-dashed border-border/80" aria-hidden="true" />
                          <ul className="m-0 mt-1 grid list-none gap-0.5 p-0">
                            {children.map(({ id: childId, link: child }) => {
                              const childIsActive = pathname === child.href;
                              return (
                                <li key={childId || child.href}>
                                  <Link
                                    className="site-nav-child mobile-nav-sublink"
                                    href={child.href}
                                    target={child.newTab ? '_blank' : undefined}
                                    rel={child.newTab ? 'noopener noreferrer' : undefined}
                                    aria-current={childIsActive ? 'page' : undefined}
                                    onClick={() => onNavigate()}
                                  >
                                    <span className="min-w-0 whitespace-normal break-normal">{child.label}</span>
                                    <ArrowRight className="size-3.5 shrink-0 text-primary/50" aria-hidden="true" />
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                          <div className="mx-1 mt-1 border-t border-dashed border-border/80" aria-hidden="true" />
                          <Link
                            className="site-nav-cta mobile-nav-sublink"
                            href={link.href}
                            target={link.newTab ? '_blank' : undefined}
                            rel={link.newTab ? 'noopener noreferrer' : undefined}
                            aria-current={pathname === link.href ? 'page' : undefined}
                            onClick={() => onNavigate()}
                          >
                            <span>{ctaLabel}</span>
                            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                          </Link>
                        </div>
                      </details>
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
        </div>
      </dialog>
    </>
  );
}
