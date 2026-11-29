/**
 * Desktop navigation bar component with hover/click dropdown panels for sub-links.
 */
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { cn } from '@/lib/utils';
import { isSectionActive, type NavItem } from '@/components/site-header/nav';

/** Props for the `DesktopNav` component. */
type DesktopNavProps = {
  items: NavItem[];
  pathname: string;
};

/** Desktop navigation bar with hover/click dropdown panels for sub-links. */
export function DesktopNav({ items, pathname }: DesktopNavProps) {
  return (
          <NavigationMenu
            viewport={false}
            className="hidden max-w-none flex-1 justify-start lg:flex"
          >
            <NavigationMenuList className="justify-start gap-0.5 xl:gap-1">
              {items.map(({ id, link, children, dropdown }) => {
                const active = isSectionActive(pathname, link.href);
                const ctaLabel = dropdown.ctaLabel?.trim() || link.label;
                const eyebrow = dropdown.eyebrow?.trim() || link.label;
                const heading = dropdown.heading?.trim();

                if (children.length > 0) {
                  return (
                    <NavigationMenuItem key={id || link.href}>
                      <NavigationMenuTrigger
                        className={cn('site-nav-item', active && 'site-nav-item-active')}
                        aria-current={active ? 'page' : undefined}
                      >
                        {link.label}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent className="site-nav-content">
                        <div className="grid sm:grid-cols-[minmax(12rem,0.72fr)_minmax(0,1.28fr)]">
                          <div className="border-b border-border bg-muted/40 p-5 sm:border-b-0 sm:border-r sm:p-6">
                            <p className="font-mono text-label font-semibold uppercase tracking-[0.1em] text-primary-strong">{eyebrow}</p>
                            {heading ? (
                              <p className="mt-3 max-w-[25ch] font-heading text-2xl leading-tight tracking-tight text-foreground">{heading}</p>
                            ) : null}
                            <NavigationMenuLink asChild>
                              <Link
                                className="site-nav-cta"
                                href={link.href}
                                target={link.newTab ? '_blank' : undefined}
                                rel={link.newTab ? 'noopener noreferrer' : undefined}
                                aria-current={pathname === link.href ? 'page' : undefined}
                              >
                                <span>{ctaLabel}</span>
                                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                              </Link>
                            </NavigationMenuLink>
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
                                  <NavigationMenuLink asChild>
                                    <Link
                                      className="site-nav-child"
                                      href={child.href}
                                      target={child.newTab ? '_blank' : undefined}
                                      rel={child.newTab ? 'noopener noreferrer' : undefined}
                                      aria-current={childIsActive ? 'page' : undefined}
                                    >
                                      <span className="min-w-0 whitespace-normal break-normal">{child.label}</span>
                                      <ArrowRight className="size-4 shrink-0 opacity-50" aria-hidden="true" />
                                    </Link>
                                  </NavigationMenuLink>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </NavigationMenuContent>
                    </NavigationMenuItem>
                  );
                }

                return (
                  <NavigationMenuItem key={id || link.href}>
                    <NavigationMenuLink asChild>
                      <Link
                        className={cn('site-nav-item', active && 'site-nav-item-active')}
                        href={link.href}
                        target={link.newTab ? '_blank' : undefined}
                        rel={link.newTab ? 'noopener noreferrer' : undefined}
                        aria-current={active ? 'page' : undefined}
                      >
                        {link.label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                );
              })}
            </NavigationMenuList>
          </NavigationMenu>

  );
}
