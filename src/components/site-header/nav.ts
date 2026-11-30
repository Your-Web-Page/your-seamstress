/**
 * Navigation data transformation and active-section matching helpers for the site header.
 */
import { disabledSectionForPath, type ContentRoutes } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { resolveItemLink, type CmsLink, type ResolvedLink } from '@your-web-page/yourweb-core/lib/routing/links';

/** Resolved child link entry inside a navigation dropdown. */
export type NavChild = {
  id?: string;
  link: ResolvedLink;
};

/** Optional metadata rendered in the left panel of a desktop nav dropdown. */
export type NavDropdown = {
  ctaLabel?: string | null;
  eyebrow?: string | null;
  heading?: string | null;
};

/** Resolved top-level navigation item with optional child links and dropdown metadata. */
export type NavItem = {
  children: NavChild[];
  dropdown: NavDropdown;
  id?: string;
  link: ResolvedLink;
};

/** Raw CMS navigation item shape before link resolution. */
type SourceNavItem = {
  children?: SourceNavItem[];
  dropdownEnabled?: boolean | null;
  dropdownCtaLabel?: string | null;
  dropdownEyebrow?: string | null;
  dropdownHeading?: string | null;
  id?: string;
  [key: string]: unknown;
};

/** Transform CMS navigation items into resolved `NavItem` objects with child links. */
export function buildNavItems(
  navigation: { items?: SourceNavItem[] | null },
  routes: ContentRoutes,
): NavItem[] {
  return (navigation.items ?? []).flatMap((item) => {
    const link = resolveItemLink(item as unknown as CmsLink, routes);
    if (!link) return [];
    // A section switched off in Settings takes its navigation links with it.
    if (disabledSectionForPath(link.href, routes)) return [];

    const children = (item.children ?? []).flatMap((child) => {
      const childLink = resolveItemLink(child as unknown as CmsLink, routes);
      if (!childLink || disabledSectionForPath(childLink.href, routes)) return [];
      return [{ id: child.id, link: childLink }];
    });

    // A dropdown switched off keeps its items in the CMS but renders the
    // top-level item as a plain link on both desktop and mobile.
    const visibleChildren = item.dropdownEnabled === false ? [] : children;

    return [
      {
        id: item.id,
        link,
        children: visibleChildren,
        dropdown: {
          ctaLabel: item.dropdownCtaLabel,
          eyebrow: item.dropdownEyebrow,
          heading: item.dropdownHeading,
        },
      },
    ];
  });
}

/** Return true if `pathname` matches `prefix` or is a nested route under it. */
export function isSectionActive(pathname: string, prefix: string): boolean {
  return pathname === prefix || (prefix !== '/' && pathname.startsWith(`${prefix}/`));
}
