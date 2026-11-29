import type { Payload } from 'payload';
import { getServerSideURL } from './get-url';
import { hasLexicalMacro } from './lexical/text';
import { linkUrl } from './links';
import { canonicalPageSlug } from './routes';

export type InternalCollection = 'pages' | 'services' | 'projects' | 'posts';

export interface InternalLinkTarget {
  relationTo: InternalCollection;
  id: string;
  path: string;
}

/** Internal destinations keyed by their public path, e.g. `/contact`. */
export type LinkTargets = Map<string, InternalLinkTarget>;

export interface LinkChange {
  collection: 'pages' | 'navigation' | 'footer' | 'posts';
  where: string;
  from: string;
  to: string;
  relationTo: InternalCollection;
  id: string;
}

export interface NormalizeLinksReport {
  scanned: number;
  changes: LinkChange[];
}

/** Hostname and port, ignoring a leading www, so the public URL defines the site. */
function hostKey(url: URL): string {
  const hostname = url.hostname.toLowerCase().replace(/^www\./, '');
  return `${hostname}${url.port ? `:${url.port}` : ''}`;
}

function configuredHostKey(): string | null {
  const publicUrl = getServerSideURL();
  if (!publicUrl) return null;
  try {
    return hostKey(new URL(publicUrl));
  } catch {
    return null;
  }
}

/** Normalize a link to a site-relative path, or null when it is not internal. */
export function internalPath(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw || raw.startsWith('//')) return null;

  let path = raw;
  if (/^https?:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      const ownHost = configuredHostKey();
      if (!ownHost || hostKey(url) !== ownHost) return null;
      path = url.pathname;
    } catch {
      return null;
    }
  } else if (!raw.startsWith('/')) {
    return null;
  }

  const href = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  return href === '/home' ? '/' : href;
}

export async function getLinkTargets(payload: Payload): Promise<LinkTargets> {
  const [pages, services, projects, posts] = await Promise.all([
    payload.find({ collection: 'pages', limit: 1000, pagination: false, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'services', limit: 1000, pagination: false, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'projects', limit: 1000, pagination: false, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'posts', limit: 1000, pagination: false, depth: 0, overrideAccess: true }),
  ]);

  const targets: LinkTargets = new Map();
  const add = (
    path: string,
    relationTo: InternalCollection,
    id: string,
    canonicalPath = path,
  ) => {
    if (!targets.has(path)) targets.set(path, { relationTo, id, path: canonicalPath });
  };

  for (const page of pages.docs) {
    const slug = canonicalPageSlug(String(page.slug ?? ''));
    if (slug) add(slug === 'home' ? '/' : `/${slug}`, 'pages', String(page.id));
  }
  for (const service of services.docs) {
    const slug = String(service.slug ?? '').replace(/^\/+|\/+$/g, '');
    if (slug) add(`/services/${slug}`, 'services', String(service.id));
  }
  for (const project of projects.docs) {
    const slug = String(project.slug ?? '').replace(/^\/+|\/+$/g, '');
    if (slug) add(`/gallery/${slug}`, 'projects', String(project.id));
  }
  for (const post of posts.docs) {
    const slug = String(post.slug ?? '').replace(/^\/+|\/+$/g, '');
    if (!slug) continue;
    add(`/posts/${slug}`, 'posts', String(post.id));
  }

  return targets;
}

/** Upgrade a structured link group from a custom site path to an internal relation. */
export function upgradeInternalLink<T>(
  link: T,
  targets: LinkTargets,
): { link: T; target: InternalLinkTarget | null } {
  if (!link || typeof link !== 'object' || Array.isArray(link)) {
    return { link, target: null };
  }
  const value = link as Record<string, unknown>;
  if (value.type !== 'external' || value.urlSource === 'macro' || hasLexicalMacro(value.url)) {
    return { link, target: null };
  }
  const path = internalPath(linkUrl(value.url));
  if (!path) return { link, target: null };
  const target = targets.get(path);
  if (!target) return { link, target: null };

  return {
    link: {
      ...value,
      type: 'internal',
      internal: { relationTo: target.relationTo, value: target.id },
      url: null,
      enabled: true,
    } as T,
    target,
  };
}

function linkLabel(link: unknown): string {
  if (!link || typeof link !== 'object') return '';
  const value = link as Record<string, unknown>;
  return linkUrl(value.url) ?? '';
}

function upgradeLexicalNode(
  node: any,
  onLink: (link: any) => any,
): { node: any; changed: boolean } {
  if (!node || typeof node !== 'object') return { node, changed: false };

  // Stored rich text is a `{ root }` document; start inside the wrapper so
  // link blocks in the root's children are audited too.
  if (node.root && typeof node.root === 'object') {
    const root = upgradeLexicalNode(node.root, onLink);
    return root.changed
      ? { node: { ...node, root: root.node }, changed: true }
      : { node, changed: false };
  }

  let next = node;
  let changed = false;

  if (
    node.type === 'block' &&
    node.fields?.blockType === 'linkBlock' &&
    node.fields?.link
  ) {
    const upgraded = onLink(node.fields.link);
    if (upgraded !== node.fields.link) {
      next = { ...next, fields: { ...node.fields, link: upgraded } };
      changed = true;
    }
  }

  if (Array.isArray(next.children)) {
    let childrenChanged = false;
    const children = next.children.map((child: any) => {
      const result = upgradeLexicalNode(child, onLink);
      if (result.changed) childrenChanged = true;
      return result.node;
    });
    if (childrenChanged) {
      next = { ...next, children };
      changed = true;
    }
  }

  return { node: next, changed };
}

/**
 * Audit every structured CMS link and, when `apply` is set, rewrite custom
 * site URLs that point at a published page, service, project or Post into
 * internal relationships. Idempotent: internal links are left untouched.
 */
export async function normalizeCmsLinks(
  payload: Payload,
  { apply = false }: { apply?: boolean } = {},
): Promise<NormalizeLinksReport> {
  const targets = await getLinkTargets(payload);
  const report: NormalizeLinksReport = { scanned: 0, changes: [] };

  const upgrade = (link: any, where: string, collection: LinkChange['collection']) => {
    report.scanned += 1;
    const { link: next, target } = upgradeInternalLink(link, targets);
    if (!target) return link;
    report.changes.push({
      collection,
      where,
      from: linkLabel(link),
      to: target.path,
      relationTo: target.relationTo,
      id: target.id,
    });
    return next;
  };

  const [pageResult, navigation, footer, postResult] = await Promise.all([
    payload.find({ collection: 'pages', limit: 1000, pagination: false, depth: 0, overrideAccess: true }),
    payload.findGlobal({ slug: 'navigation', depth: 0, overrideAccess: true }),
    payload.findGlobal({ slug: 'footer', depth: 0, overrideAccess: true }),
    payload.find({ collection: 'posts', limit: 1000, pagination: false, depth: 0, overrideAccess: true }),
  ]);

  for (const page of pageResult.docs) {
    if (!Array.isArray(page.layout)) continue;
    let changed = false;
    const layout = (page.layout as any[]).map((block: any, index: number) => {
      if (!block || typeof block !== 'object') return block;
      const where = `${page.title} · ${block.blockType} ${index + 1}`;

      if (block.blockType === 'hero' || block.blockType === 'cta') {
        const primaryLink = upgrade(block.primaryLink, `${where} primary link`, 'pages');
        const secondaryLink = upgrade(block.secondaryLink, `${where} secondary link`, 'pages');
        if (primaryLink !== block.primaryLink || secondaryLink !== block.secondaryLink) {
          changed = true;
          return { ...block, primaryLink, secondaryLink };
        }
      }

      if (block.blockType === 'cardGrid' && Array.isArray(block.cards)) {
        const cards = block.cards.map((card: any, cardIndex: number) => {
          if (!card?.link) return card;
          return { ...card, link: upgrade(card.link, `${where} card ${cardIndex + 1}`, 'pages') };
        });
        if (cards.some((card: any, cardIndex: number) => card.link !== block.cards[cardIndex].link)) {
          changed = true;
          return { ...block, cards };
        }
      }

      if (block.blockType === 'reviewInvite') {
        let reviewChanged = false;
        const links = Array.isArray(block.links)
          ? block.links.map((item: any, itemIndex: number) => {
              if (!item?.link) return item;
              const link = upgrade(
                item.link,
                `${where} review link ${itemIndex + 1}`,
                'pages',
              );
              if (link !== item.link) reviewChanged = true;
              return link === item.link ? item : { ...item, link };
            })
          : block.links;
        const secondaryLink = block.secondaryLink
          ? upgrade(block.secondaryLink, `${where} secondary link`, 'pages')
          : block.secondaryLink;
        if (secondaryLink !== block.secondaryLink) reviewChanged = true;

        if (reviewChanged) {
          changed = true;
          return { ...block, links, secondaryLink };
        }
      }

      return block;
    });

    if (changed && apply) {
      await payload.update({
        collection: 'pages',
        id: page.id,
        data: { layout, _status: 'published' },
        depth: 0,
        overrideAccess: true,
      });
    }
  }

  const navigationItems = Array.isArray(navigation?.items) ? navigation.items : [];
  let navigationChanged = false;
  const items = navigationItems.map((item: any, index: number) => {
    const link = upgrade(item.link, `Navigation · item ${index + 1}`, 'navigation');
    let children = item.children;
    let childrenChanged = false;
    if (Array.isArray(item.children)) {
      children = item.children.map((child: any, childIndex: number) => {
        const upgraded = upgrade(
          child.link,
          `Navigation · item ${index + 1} dropdown ${childIndex + 1}`,
          'navigation',
        );
        if (upgraded !== child.link) childrenChanged = true;
        return upgraded === child.link ? child : { ...child, link: upgraded };
      });
    }
    if (link !== item.link || childrenChanged) {
      navigationChanged = true;
      return { ...item, link, children };
    }
    return item;
  });

  const headerCta = navigation?.ctaLink;
  const ctaLink = headerCta
    ? upgrade(headerCta, 'Navigation · header button', 'navigation')
    : headerCta;
  if (ctaLink !== headerCta) navigationChanged = true;

  if (navigationChanged && apply) {
    await payload.updateGlobal({
      slug: 'navigation',
      data: {
        items,
        ...(ctaLink !== undefined ? { ctaLink } : {}),
      },
      depth: 0,
      overrideAccess: true,
    });
  }

  const columns = Array.isArray(footer?.columns) ? footer.columns : [];
  let footerChanged = false;
  const nextColumns = columns.map((column: any, columnIndex: number) => {
    if (!Array.isArray(column.items)) return column;
    let columnChanged = false;
    const columnItems = column.items.map((item: any, itemIndex: number) => {
      const link = upgrade(
        item.link,
        `Footer · ${column.label || `column ${columnIndex + 1}`} item ${itemIndex + 1}`,
        'footer',
      );
      if (link !== item.link) columnChanged = true;
      return link === item.link ? item : { ...item, link };
    });
    if (columnChanged) footerChanged = true;
    return columnChanged ? { ...column, items: columnItems } : column;
  });

  const bottomLinks = Array.isArray(footer?.bottomLinks) ? footer.bottomLinks : [];
  let bottomChanged = false;
  const nextBottomLinks = bottomLinks.map((item: any, index: number) => {
    const link = upgrade(item.link, `Footer · bottom link ${index + 1}`, 'footer');
    if (link !== item.link) bottomChanged = true;
    return link === item.link ? item : { ...item, link };
  });
  if (bottomChanged) footerChanged = true;

  if (footerChanged && apply) {
    await payload.updateGlobal({
      slug: 'footer',
      data: {
        tagline: footer.tagline,
        columns: nextColumns,
        bottomLinks: nextBottomLinks,
      },
      depth: 0,
      overrideAccess: true,
    });
  }

  for (const post of postResult.docs) {
    const content = post.content;
    if (!content || typeof content !== 'object' || !('root' in content)) continue;
    const result = upgradeLexicalNode(content, (link) =>
      upgrade(link, `Post · ${post.title} link block`, 'posts'),
    );
    if (result.changed && apply) {
      await payload.update({
        collection: 'posts',
        id: post.id,
        data: { content: result.node },
        depth: 0,
        overrideAccess: true,
      });
    }
  }

  return report;
}
