/**
 * Desktop navigation bar component with dropdown panels for sub-links.
 *
 * The single Services dropdown is a native `<details>` element, which keeps
 * keyboard support and the open state without shipping a navigation-menu
 * primitive. A small document listener closes it on outside interaction.
 */
'use client';

import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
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
    const closeMenus = (event: PointerEvent) => {
      if (navRef.current?.contains(event.target as Node)) return;
      navRef.current?.querySelectorAll('details[open]').forEach((details) => {
        details.removeAttribute('open');
      });
    };

    document.addEventListener('pointerdown', closeMenus);
    return () => document.removeEventListener('pointerdown', closeMenus);
  }, []);

  return (
    <nav
      ref={navRef}
      aria-label="Primary"
      className="hidden max-w-none flex-1 justify-start lg:flex"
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
                    <div className="grid sm:grid-cols-[minmax(12rem,0.72fr)_minmax(0,1.28fr)]">
                      <div className="border-b border-border bg-muted/40 p-5 sm:border-b-0 sm:border-r sm:p-6">
                        <p className="font-mono text-label font-semibold uppercase tracking-[0.1em] text-primary-strong">{eyebrow}</p>
                        {heading ? (
                          <p className="mt-3 max-w-[25ch] font-heading text-2xl leading-tight tracking-tight text-foreground">{heading}</p>
                        ) : null}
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
                      <ul className="m-0 grid list-none gap-2 bg-popover p-3 sm:grid-cols-2">
                        {children.map(({ id: childId, link: child }, index) => {
                          const childIsActive = pathname === child.href;
                          return (
                            <li
                              className={cn(
                                'min-w-0 bg-popover',
                                children.length % 2 === 1 && index === children.length - 1 && 'sm:col-span-2',
                              )}
                              key={childId || child.href}
                            >
                              <Link
                                className="site-nav-child"
                                href={child.href}
                                target={child.newTab ? '_blank' : undefined}
                                rel={child.newTab ? 'noopener noreferrer' : undefined}
                                aria-current={childIsActive ? 'page' : undefined}
                                onClick={(event) => event.currentTarget.closest('details')?.removeAttribute('open')}
                              >
                                <span className="min-w-0 whitespace-normal break-normal">{child.label}</span>
                                <ArrowRight className="size-4 shrink-0 opacity-50" aria-hidden="true" />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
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
