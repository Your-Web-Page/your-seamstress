import { lexicalToPlainText } from './lexical/text';
import { pageSectionKey, sectionPath, type ContentRoutes } from './content-routes';
import { macroHref } from './macros';
import { canonicalPageSlug } from './routes';

export interface CmsLink {
  /** Set on optional page links; false hides the link without deleting its values. */
  enabled?: boolean | null;
  /** Set on navigation/footer array items; the link value itself is nested here. */
  link?: CmsLink | null;
  /** Link labels are Lexical so the editor can hold Macro inline blocks. */
  label?: unknown;
  type?: 'internal' | 'external' | string | null;
  internal?: {
    relationTo?: string | null;
    value?: string | { slug?: string | null; title?: string | null } | null;
  } | null;
  urlSource?: 'custom' | 'macro' | string | null;
  url?: string | null;
  /** A populated Macro document or its id; only populated macro links can render. */
  macro?: unknown;
  newTab?: boolean | null;
}

export interface ResolvedLink {
  href: string;
  label: string;
  newTab: boolean;
}

const ROUTE_PREFIXES: Record<string, string> = {
  pages: '',
};

/** Accept site-relative paths, anchors, http(s), mailto and tel links only. */
export function safeHref(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const href = value.trim();
  // `//host` is protocol-relative and leaves this site, so it is not a
  // site-relative path even though it starts with a slash.
  if (!href || href.startsWith('//')) return null;
  return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href) ? href : null;
}

/** Rich-text link labels are stored for the editor; links render their label text. */
export function linkLabelText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  return lexicalToPlainText(value).trim();
}

/** Read a macro relationship whether Payload returned the raw macro doc or a flattened macro. */
function macroLink(value: unknown): { href: string; label: string; newTab: boolean } | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const link =
    record.link && typeof record.link === 'object' && !Array.isArray(record.link)
      ? (record.link as Record<string, unknown>)
      : null;
  const url =
    typeof record.url === 'string'
      ? record.url
      : typeof link?.url === 'string'
        ? link.url
        : null;
  const href = macroHref({
    key: typeof record.key === 'string' ? record.key : undefined,
    value: typeof record.value === 'string' ? record.value : '',
    url,
  });
  if (!href) return null;
  return {
    href,
    label: typeof record.value === 'string' ? record.value.trim() : '',
    newTab: Boolean(record.newTab ?? link?.newTab),
  };
}

export function resolveLink(
  link?: CmsLink | null,
  fallbackLabel = '',
  routes?: ContentRoutes,
): ResolvedLink | null {
  if (!link || link.enabled === false) return null;

  if (link.type === 'external') {
    const macro = link.urlSource === 'macro' ? macroLink(link.macro) : null;
    const href = macro?.href ?? safeHref(link.url);
    if (!href) return null;
    return {
      href,
      label: linkLabelText(link.label) || macro?.label || fallbackLabel || href,
      newTab: Boolean(link.newTab || macro?.newTab),
    };
  }

  if (link.type !== 'internal') return null;

  const relationTo = link.internal?.relationTo;
  const value = link.internal?.value;
  if (!relationTo || !value || typeof value !== 'object') return null;

  const section =
    relationTo === 'projects'
      ? 'projects'
      : relationTo === 'posts'
        ? 'posts'
        : relationTo === 'services'
          ? 'services'
          : null;
  let prefix: string | undefined;
  if (section) {
    if (!routes) return null;
    prefix = `${sectionPath(section, routes)}/`;
  } else {
    prefix = ROUTE_PREFIXES[relationTo];
  }
  if (prefix === undefined) return null;

  const slug = typeof value.slug === 'string' ? value.slug.trim() : '';
  if (!slug) return null;

  if (relationTo === 'pages') {
    const pageSection = pageSectionKey(slug);
    if (pageSection) {
      if (!routes) return null;
      return {
        href: sectionPath(pageSection, routes),
        // The Settings label wins for section links so a page title does not
        // override the editor's navigation label.
        label: routes[pageSection].label,
        newTab: Boolean(link.newTab),
      };
    }
  }

  const pagePath = canonicalPageSlug(slug);
  const href = relationTo === 'pages' ? (pagePath === 'home' ? '/' : `/${pagePath}`) : `${prefix}${slug}`;
  const label =
    linkLabelText(link.label) ||
    (typeof value.title === 'string' ? value.title.trim() : '') ||
    fallbackLabel ||
    href;

  return { href, label, newTab: Boolean(link.newTab) };
}

/** Resolve the link nested in a navigation or footer item. */
export function resolveItemLink(
  item: CmsLink | null | undefined,
  routes: ContentRoutes,
): ResolvedLink | null {
  if (!item?.link) return null;
  return resolveLink(item.link, linkLabelText(item.label), routes);
}
