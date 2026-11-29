/**
 * One-time migration from the old Pages documents for the three section
 * landing pages to their new globals.
 *
 * It copies the page layout/SEO into the global, rewrites links that pointed at
 * the page document to the new section link type, and then removes the old
 * documents. It is idempotent and can also recover if the documents were
 * deleted before their links were rewritten (page IDs are read from versions).
 */
import type { Payload } from 'payload';
import { lexicalToPlainText } from '@/lib/lexical/text';
import { linkLabelText } from '@/lib/routing/links';
import {
  CONTENT_SECTION_PAGE_SLUGS,
  contentRoutesWithDefaults,
  sectionPath,
  type ContentSectionKey,
  type ContentRoutes,
} from '@/lib/routing/content-routes';
import { SECTION_PAGE_GLOBALS } from '@/payload/globals/SectionPages';
import { textToLexical } from '@/payload/seed/lib/lexical';

const SECTIONS: ContentSectionKey[] = ['projects', 'posts', 'services'];

/** Stable page slug → section key for the old landing page documents. */
const SECTION_BY_PAGE_SLUG = Object.fromEntries(
  SECTIONS.map((section) => [CONTENT_SECTION_PAGE_SLUGS[section], section]),
) as Record<string, ContentSectionKey>;

type IdMap = Map<string, ContentSectionKey>;

/** Last-resort match for a deleted page relation whose label names the section. */
function sectionForLabel(value: unknown): ContentSectionKey | null {
  const text = linkLabelText(value).toLowerCase().replace(/^see (the )?/, '').trim();
  if (text === 'gallery' || text === 'our work') return 'projects';
  if (text === 'threads' || text === 'post' || text === 'posts') return 'posts';
  if (text === 'service' || text === 'services') return 'services';
  return null;
}

/**
 * Resolve a link's page relation to a section. A relation is only treated as a
 * section when its id belonged to one of the old section pages, or when the
 * declared page no longer exists at all.
 */
function sectionForLink(
  link: any,
  routes: ContentRoutes,
  ids: IdMap,
  knownPageIds: Set<string>,
): ContentSectionKey | null {
  if (!link || typeof link !== 'object') return null;
  if (link.type === 'internal' && link.internal?.relationTo === 'pages') {
    const value = link.internal.value;
    if (value && typeof value === 'object') {
      const slug = String((value as { slug?: unknown }).slug ?? '');
      if (slug) return SECTION_BY_PAGE_SLUG[slug] ?? null;
      const id = String((value as { id?: unknown }).id ?? '');
      if (id) return ids.get(id) ?? null;
      return null;
    }
    if (value !== undefined && value !== null) {
      const id = String(value);
      const section = ids.get(id);
      if (section) return section;
      // Still an existing page (for example "Terms of Service"): leave it.
      if (knownPageIds.has(id)) return null;
    }
    // The referenced page was deleted before its links were rewritten.
    return sectionForLabel(link.label);
  }
  if (link.type === 'external') {
    const url = lexicalToPlainText(link.url).trim().replace(/\/+$/, '');
    for (const section of SECTIONS) {
      if (url === sectionPath(section, routes)) return section;
    }
    for (const section of SECTIONS) {
      if (url === `/${CONTENT_SECTION_PAGE_SLUGS[section]}`) return section;
    }
  }
  return null;
}

/** Recursively rewrite legacy section-page links into `type: 'section'` links. */
function rewriteLinks(
  value: any,
  routes: ContentRoutes,
  ids: IdMap,
  knownPageIds: Set<string>,
): { value: any; changed: boolean } {
  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const result = rewriteLinks(item, routes, ids, knownPageIds);
      changed = changed || result.changed;
      return result.value;
    });
    return { value: changed ? next : value, changed };
  }
  if (!value || typeof value !== 'object') return { value, changed: false };

  const linkType = (value as { type?: unknown }).type;
  if (linkType === 'section') {
    const section = (value as { section?: ContentSectionKey }).section;
    if (!section || !routes[section]) return { value, changed: false };
    const existingLabel = linkLabelText((value as { label?: unknown }).label);
    // A link migrated before the label was fixed can still say "See the gallery".
    if (!/gallery/i.test(existingLabel)) return { value, changed: false };
    const nextLabel = /^see\s/i.test(existingLabel)
      ? `See ${routes[section].label.toLowerCase()}`
      : routes[section].label;
    return {
      value: { ...(value as Record<string, unknown>), label: textToLexical(nextLabel) },
      changed: true,
    };
  }
  if (linkType === 'internal' || linkType === 'external') {
    const section = sectionForLink(value, routes, ids, knownPageIds);
    if (!section) return { value, changed: false };
    const { internal: _internal, url: _url, ...rest } = value as Record<string, unknown>;
    const existingLabel = linkLabelText(rest.label);
    // "See the gallery" becomes "See our work"; a plain old name becomes the
    // current section label. Custom labels keep their wording otherwise.
    const nextLabel = /^see\s/i.test(existingLabel)
      ? `See ${routes[section].label.toLowerCase()}`
      : routes[section].label;
    return {
      value: {
        ...rest,
        type: 'section',
        section,
        internal: null,
        url: null,
        label: textToLexical(nextLabel),
      },
      changed: true,
    };
  }

  let changed = false;
  const next: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const result = rewriteLinks(child, routes, ids, knownPageIds);
    changed = changed || result.changed;
    next[key] = result.value;
  }
  return { value: changed ? next : value, changed };
}

/** Add live section page documents and their versions to the id map. */
async function sectionPageIds(payload: Payload, live: any[]): Promise<IdMap> {
  const ids: IdMap = new Map();
  for (const page of live) {
    const section = SECTION_BY_PAGE_SLUG[String(page.slug ?? '')];
    if (section) ids.set(String(page.id), section);
  }

  // A previous run may have deleted the documents before a link-rewrite pass.
  // Versions keep the parent id and slug, so the remaining links can recover.
  try {
    const versions = await payload.findVersions({
      collection: 'pages',
      limit: 1000,
      pagination: false,
      depth: 0,
      overrideAccess: true,
    });
    for (const entry of versions.docs as any[]) {
      const slug = String(entry?.version?.slug ?? '');
      const section = SECTION_BY_PAGE_SLUG[slug];
      const id = String(entry?.parent ?? entry?.version?.id ?? '');
      if (section && id) ids.set(id, section);
    }
  } catch {
    // Versions are best-effort; live documents still migrate fine.
  }

  return ids;
}

/**
 * Move the three old section page documents into their globals and update any
 * links that referenced them. Safe to call on every startup.
 */
export async function migrateSectionPages(payload: Payload): Promise<void> {
  let allPages: any[] = [];
  try {
    const result = await payload.find({
      collection: 'pages',
      limit: 1000,
      depth: 2,
      pagination: false,
      overrideAccess: true,
    });
    allPages = result.docs as any[];
  } catch {
    return;
  }

  const pages = allPages.filter((page) => SECTION_BY_PAGE_SLUG[String(page.slug ?? '')]);
  const knownPageIds = new Set(allPages.map((page) => String(page.id)));
  const ids = await sectionPageIds(payload, pages);

  const settings = await payload
    .findGlobal({ slug: 'settings', depth: 0, overrideAccess: true })
    .catch(() => null);
  const routes = contentRoutesWithDefaults(settings);

  // Rewrite links in navigation, footer, and every page (including the old
  // section pages themselves) before the referenced documents are deleted.
  const globals: Array<'navigation' | 'footer'> = ['navigation', 'footer'];
  for (const slug of globals) {
    const doc = await payload
      .findGlobal({ slug, depth: 2, overrideAccess: true })
      .catch(() => null);
    if (!doc) continue;
    const result = rewriteLinks(doc, routes, ids, knownPageIds);
    if (!result.changed) continue;
    // Write only the field that holds links: other footer fields (for example
    // the populated contact macro) cannot be written back at depth 2.
    const data =
      slug === 'footer'
        ? { columns: (result.value as any).columns }
        : { items: (result.value as any).items };
    try {
      await payload.updateGlobal({ slug, data, overrideAccess: true } as any);
    } catch (e: any) {
      console.warn('[section-pages] could not rewrite', slug, e?.message);
    }
  }

  for (const page of allPages) {
    const result = rewriteLinks(page, routes, ids, knownPageIds);
    if (!result.changed) continue;
    const { layout } = result.value as { layout?: unknown };
    if (!layout) continue;
    await payload
      .update({
        collection: 'pages',
        id: page.id,
        data: { layout } as any,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => undefined);
  }

  for (const page of pages) {
    const section = SECTION_BY_PAGE_SLUG[String(page.slug ?? '')];
    if (!section) continue;
    const globalSlug = SECTION_PAGE_GLOBALS[section];

    const current = await payload
      .findGlobal({ slug: globalSlug as any, depth: 0, overrideAccess: true })
      .catch(() => null);
    const hasLayout = Array.isArray((current as any)?.layout) && (current as any).layout.length > 0;
    if (!hasLayout) {
      await payload
        .updateGlobal({
          slug: globalSlug as any,
          data: {
            ...(page.meta ? { meta: page.meta } : {}),
            layout: Array.isArray(page.layout) ? page.layout : [],
          },
          overrideAccess: true,
        })
        .catch(() => undefined);
    }

    await payload
      .delete({ collection: 'pages', id: page.id, overrideAccess: true })
      .catch(() => undefined);
  }
}
