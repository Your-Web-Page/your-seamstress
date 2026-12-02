/**
 * Desktop navigation bar component with dropdown panels for sub-links.
 *
 * Each dropdown is a native `<details>` element, which keeps keyboard support
 * and the open state without shipping a navigation-menu primitive. Small
 * listeners close the other dropdowns when one opens and close everything on
 * outside interaction.
 */
'use client';

import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { cn } from '@your-web-page/yourweb-core/lib/utils';
import { isSectionActive, type NavItem } from '@/components/site-header/nav';

/** Props for the `DesktopNav` component. */
type DesktopNavProps = {
  items: NavItem[];
  pathname: string;
};

/** Desktop navigation bar with dropdown panels for sub-links. */
export function DesktopNav({ items, pathname }: DesktopNavProps) {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;

    const closeMenus = (event: PointerEvent) => {
      if (nav?.contains(event.target as Node)) return;
      nav?.querySelectorAll('details[open]').forEach((details) => {
        details.removeAttribute('open');
      });
    };

    // `toggle` does not bubble, so listen in the capture phase on the nav.
    // Opening one dropdown closes any other that is still open.
    const closeOtherMenus = (event: Event) => {
      const opened = event.target;
      if (!(opened instanceof HTMLDetailsElement) || !opened.open) return;
      nav?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach((details) => {
        if (details !== opened) details.removeAttribute('open');
      });
    };

    document.addEventListener('pointerdown', closeMenus);
    nav?.addEventListener('toggle', closeOtherMenus, true);
    return () => {
      document.removeEventListener('pointerdown', closeMenus);
      nav?.removeEventListener('toggle', closeOtherMenus, true);
    };
  }, []);

  return (
    <nav
      ref={navRef}
      aria-label="Primary"
      className="hidden max-w-none flex-1 justify-start xl:flex"
    >
      <ul className="m-0 flex list-none items-center justify-start gap-0.5 p-0 xl:gap-1">
        {items.map(({ id, link, children, dropdown }) => {
          const active = isSectionActive(pathname, link.href);
          const ctaLabel = dropdown.ctaLabel?.trim() || link.label;
          const eyebrow = dropdown.eyebrow?.trim() || link.label;
          const heading = dropdown.heading?.trim();

          if (children.length > 0) {
            return (
              <li className="relative" key={id || link.href}>
                <details
                  className="site-nav-details group/nav"
                  onKeyDown={(event) => {
                    if (event.key !== 'Escape' || !event.currentTarget.open) return;
                    event.currentTarget.removeAttribute('open');
                    event.currentTarget.querySelector('summary')?.focus();
                  }}
                >
                  <summary
                    className={cn('site-nav-item cursor-pointer list-none gap-1.5 [&::-webkit-details-marker]:hidden', active && 'site-nav-item-active')}
                    aria-current={active ? 'page' : undefined}
                  >
                    {link.label}
                    <ChevronDown
                      aria-hidden="true"
                      className="size-3.5 shrink-0 transition-transform group-open/nav:rotate-180"
                    />
                  </summary>
                  <div className="site-nav-content absolute left-0 top-full z-50">
                    <div className="p-2">
                      <div className="px-2.5 pb-2.5 pt-1.5">
                        <p className="font-mono text-label font-semibold uppercase tracking-[0.12em] text-primary-strong">{eyebrow}</p>
                        {heading ? (
                          <p className="mt-1.5 max-w-[26ch] font-heading text-lg leading-snug tracking-tight text-foreground">{heading}</p>
                        ) : null}
                      </div>
                      <div className="mx-1 border-t border-dashed border-border/80" aria-hidden="true" />
                      <ul className="m-0 mt-1 grid list-none gap-0.5 p-0">
                        {children.map(({ id: childId, link: child }) => {
                          const childIsActive = pathname === child.href;
                          return (
                            <li key={childId || child.href}>
                              <Link
                                className="site-nav-child group/child"
                                href={child.href}
                                target={child.newTab ? '_blank' : undefined}
                                rel={child.newTab ? 'noopener noreferrer' : undefined}
                                aria-current={childIsActive ? 'page' : undefined}
                                onClick={(event) => event.currentTarget.closest('details')?.removeAttribute('open')}
                              >
                                <span className="min-w-0 whitespace-normal break-normal">{child.label}</span>
                                <ArrowRight
                                  className="size-3.5 shrink-0 text-primary/50 transition-transform duration-200 group-hover/child:translate-x-0.5"
                                  aria-hidden="true"
                                />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                      <div className="mx-1 mt-1 border-t border-dashed border-border/80" aria-hidden="true" />
                      <Link
                        className="site-nav-cta"
                        href={link.href}
                        target={link.newTab ? '_blank' : undefined}
                        rel={link.newTab ? 'noopener noreferrer' : undefined}
                        aria-current={pathname === link.href ? 'page' : undefined}
                        onClick={(event) => event.currentTarget.closest('details')?.removeAttribute('open')}
                      >
                        <span>{ctaLabel}</span>
                        <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </details>
              </li>
            );
          }

          return (
            <li key={id || link.href}>
              <Link
                className={cn('site-nav-item', active && 'site-nav-item-active')}
                href={link.href}
                target={link.newTab ? '_blank' : undefined}
                rel={link.newTab ? 'noopener noreferrer' : undefined}
                aria-current={active ? 'page' : undefined}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
