import { lexicalToPlainText } from './lexical/text';
import { canonicalPageSlug, canonicalPublicHref } from './routes';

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
  url?: string | null;
  href?: string | null;
  newTab?: boolean | null;
}

export interface ResolvedLink {
  href: string;
  label: string;
  newTab: boolean;
}

/** Keeps older CMS copy and link labels in sync with the Threads rename. */
export function normalizeThreadCopy(value?: string | null): string {
  return value ? value.replace(/\bThe Thread\b/g, 'Threads') : '';
}

const ROUTE_PREFIXES: Record<string, string> = {
  pages: '',
  services: '/services/',
  projects: '/gallery/',
  newsletter: '/threads/',
};

/** Accept site-relative paths, anchors, http(s), mailto and tel links only. */
export function safeHref(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  // `//host` is protocol-relative and leaves this site, so it is not a
  // site-relative path even though it starts with a slash.
  if (raw.startsWith('//')) return null;
  const href = canonicalPublicHref(raw);
  if (!href) return null;
  return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href) ? href : null;
}

/** Link shape used before the shared link field existed. */
export function legacyLink(
  href?: string | null,
  label?: string | null,
  newTab?: boolean | null,
): ResolvedLink | null {
  const safe = safeHref(href);
  if (!safe) return null;
  return { href: safe, label: normalizeThreadCopy((label || '').trim()) || safe, newTab: Boolean(newTab) };
}

export function legacyCmsLink(href?: string | null, label?: string | null): CmsLink | undefined {
  return href ? { type: 'external', url: href, label: label ?? '' } : undefined;
}

/** Rich-text link labels are stored for the editor; links render their label text. */
export function linkLabelText(value: unknown): string {
  if (typeof value === 'string') return normalizeThreadCopy(value.trim());
  return normalizeThreadCopy(lexicalToPlainText(value).trim());
}

export function resolveLink(link?: CmsLink | null, fallbackLabel = ''): ResolvedLink | null {
  if (!link || link.enabled === false) return null;

  const direct = legacyLink(link.href, linkLabelText(link.label), link.newTab);
  if (direct) return direct;

  if (link.type === 'external') {
    const href = safeHref(link.url);
    if (!href) return null;
    return { href, label: linkLabelText(link.label) || fallbackLabel || href, newTab: Boolean(link.newTab) };
  }

  if (link.type !== 'internal') return null;

  const relationTo = link.internal?.relationTo;
  const value = link.internal?.value;
  if (!relationTo || !value || typeof value !== 'object') return null;

  const prefix = ROUTE_PREFIXES[relationTo];
  if (prefix === undefined) return null;

  const slug = typeof value.slug === 'string' ? value.slug.trim() : '';
  if (!slug) return null;

  const pagePath = slug === 'newsletters' ? 'threads' : canonicalPageSlug(slug);
  const href = relationTo === 'pages' ? (pagePath === 'home' ? '/' : `/${pagePath}`) : `${prefix}${slug}`;
  const rawLabel =
    linkLabelText(link.label) ||
    (typeof value.title === 'string' ? value.title.trim() : '') ||
    fallbackLabel ||
    href;
  const label = normalizeThreadCopy(rawLabel);

  return { href, label, newTab: Boolean(link.newTab) };
}

/** Navigation/footer items now store their link in a nested group; older items stored it inline. */
export function resolveItemLink(item?: CmsLink | null): ResolvedLink | null {
  if (!item) return null;
  return resolveLink(item.link ?? item, linkLabelText(item.label));
}

/** Existing optional links predate the enable checkbox, so show them as enabled. */
export function normalizeOptionalLink<T extends CmsLink | null | undefined>(link: T): T {
  if (!link || typeof link !== 'object' || typeof link.enabled === 'boolean') return link;
  const hasValue = Boolean(link.href || link.url || link.internal?.relationTo || link.internal?.value);
  return (hasValue ? { ...link, enabled: true } : link) as T;
}

/** Keep the admin checkbox in sync with links saved before it existed. */
export function withPageLinkToggles<T extends { layout?: unknown }>(doc: T): T {
  if (!Array.isArray(doc.layout)) return doc;

  const layout = doc.layout.map((block: any) => {
    if (!block || typeof block !== 'object') return block;
    if (block.blockType === 'hero' || block.blockType === 'cta') {
      return {
        ...block,
        primaryLink: normalizeOptionalLink(block.primaryLink),
        secondaryLink: normalizeOptionalLink(block.secondaryLink),
      };
    }
    if (block.blockType === 'cardGrid' && Array.isArray(block.cards)) {
      return {
        ...block,
        cards: block.cards.map((card: any) => ({
          ...card,
          link: normalizeOptionalLink(card.link),
        })),
      };
    }
    return block;
  });

  return { ...doc, layout };
}
