'use client';

/**
 * Sticky site header component with skip-to-content link, brand logo,
 * desktop/mobile navigation, theme switcher, and optional CTA button.
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BrandLogo } from '@/components/site-footer/BrandLogo';
import { ThreadRule } from '@/components/layout/ThreadRule';
import { ThemeSwitcher } from '@/components/layout/ThemeSwitcher';
import { Button } from '@/components/ui/button';
import { DesktopNav } from '@/components/site-header/DesktopNav';
import { MobileNav } from '@/components/site-header/MobileNav';
import { buildNavItems } from '@/components/site-header/nav';
import { disabledSectionForPath, type ContentRoutes } from '@abdulmalik813/yourweb-core/lib/routing/content-routes';
import { resolveLink, type CmsLink } from '@abdulmalik813/yourweb-core/lib/routing/links';

/** Props for the `SiteHeader` component. */
interface SiteHeaderProps {
  navigation: Parameters<typeof buildNavItems>[0] & { ctaLink?: CmsLink | null };
  routes: ContentRoutes;
  settings: {
    brand?: string | null;
  };
}

/** Sticky top navigation header with skip link, brand logo, desktop/mobile nav, and theme switcher. */
export function SiteHeader({ settings, navigation, routes }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = buildNavItems(navigation, routes);
  const resolvedCta = resolveLink(navigation?.ctaLink, '', routes);
  const ctaLink = resolvedCta && !disabledSectionForPath(resolvedCta.href, routes) ? resolvedCta : null;
  const brandName = settings.brand?.trim() ?? '';

  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-foreground focus:px-4 focus:py-3 focus:font-medium focus:text-background"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-50 w-full px-2 py-2 sm:px-4 sm:py-3" id="top">
        <div className="theme-site-header relative mx-auto w-full max-w-[1360px] rounded-2xl border border-border/80 bg-background/90 text-foreground shadow-[0_18px_55px_-32px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors sm:rounded-3xl">
        <div className="mx-auto flex min-h-16 w-full max-w-[1360px] items-center justify-between gap-2 px-4 sm:min-h-[82px] sm:px-6 lg:gap-4 lg:px-8">
          <Link
            className="group flex min-w-0 shrink-0 items-center no-underline"
            href="/"
            aria-label={brandName ? `${brandName} home` : 'Home'}
            onClick={() => setMobileOpen(false)}
          >
            <span className="grid min-w-0 max-w-[48vw] gap-0.5 break-words sm:max-w-48 [overflow-wrap:anywhere]">
              <BrandLogo className="h-9 sm:h-11" priority />
            </span>
          </Link>

          <DesktopNav items={navItems} pathname={pathname} />

          <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-0 lg:gap-2">
            <ThemeSwitcher />
            {ctaLink ? (
              <Button asChild className="hidden sm:inline-flex">
                <Link
                  href={ctaLink.href}
                  target={ctaLink.newTab ? '_blank' : undefined}
                  rel={ctaLink.newTab ? 'noopener noreferrer' : undefined}
                >
                  {ctaLink.label}
                </Link>
              </Button>
            ) : null}
            <MobileNav
              brand={brandName}
              ctaLink={ctaLink}
              items={navItems}
              open={mobileOpen}
              onOpenChange={setMobileOpen}
              onNavigate={() => setMobileOpen(false)}
              pathname={pathname}
            />
          </div>
        </div>
        <ThreadRule className="pointer-events-none absolute inset-x-8 bottom-0 h-2 w-auto text-primary/55" />
        </div>
      </header>
    </>
  );
}
