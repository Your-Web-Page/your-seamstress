/**
 * The content sections whose public URL and navigation label are edited in
 * Settings. Each section has one stable page document; this module maps that
 * document to the public path and label the editor chooses.
 */
export type ContentSectionKey = 'projects' | 'posts' | 'services';

/** Route label and URL segment for a configurable content section. */
export interface ContentSectionRoute {
  /**
   * Whether the section is published. A disabled section keeps its content
   * and route values, but the site, navigation, feeds, sitemaps and search
   * leave it out and its public pages return 404. Missing means enabled.
   */
  enabled?: boolean;
  label: string;
  /** One-item label from Settings, used in prose such as "each new thread". */
  singularLabel: string;
  slug: string;
}

/** Configured public routes for projects, posts, and services sections. */
export interface ContentRoutes {
  projects: ContentSectionRoute;
  posts: ContentSectionRoute;
  services: ContentSectionRoute;
}

/** Default public URLs and labels for the configurable content sections. */
export const DEFAULT_CONTENT_ROUTES: ContentRoutes = {
  projects: { enabled: true, label: 'Projects', singularLabel: 'Project', slug: 'projects' },
  posts: { enabled: true, label: 'Posts', singularLabel: 'Post', slug: 'posts' },
  services: { enabled: true, label: 'Services', singularLabel: 'Service', slug: 'services' },
};

/** Public page documents that back the configurable sections. */
export const CONTENT_SECTION_PAGE_SLUGS: Record<ContentSectionKey, string> = {
  projects: 'gallery',
  posts: 'posts',
  services: 'services',
};

const RESERVED_SECTION_SLUGS = new Set([
  '_next',
  'about',
  'admin',
  'api',
  'contact',
  'faq',
  'feed.xml',
  'gallery',
  'home',
  'llms.txt',
  'preview',
  'posts',
  'privacy',
  'projects',
  'robots.txt',
  'services',
  'sitemap',
  'sitemap.xml',
  'sitemaps',
  'unsubscribe',
]);

/** Read the public section slugs currently configured in Settings. */
export function configuredSectionSlugs(configured?: unknown): string[] {
  if (!configured || typeof configured !== 'object') return [];

  return Object.values(configured as Record<string, unknown>).flatMap((value) => {
    if (!value || typeof value !== 'object') return [];
    const slug = cleanSectionSlug((value as { slug?: unknown }).slug);
    return slug ? [slug] : [];
  });
}

/**
 * Reserved path segments include the static site routes plus every section
 * route currently configured in Settings. Sitemap routes derived from those
 * slugs are reserved too, so a future section cannot take a generated path.
 */
export function reservedSectionSlugs(configured?: unknown): Set<string> {
  const reserved = new Set(RESERVED_SECTION_SLUGS);
  for (const slug of configuredSectionSlugs(configured)) {
    reserved.add(slug);
    reserved.add(`${slug}-sitemap.xml`);
    reserved.add(`${slug}-news-sitemap.xml`);
  }
  return reserved;
}

/** Convert an editor value into one URL segment. */
export function cleanSectionSlug(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Validate that a section slug is a lowercase URL segment and does not collide with reserved routes. */
export function validateSectionSlug(
  value: unknown,
  allowedReserved: string[] = [],
  configured?: unknown,
): true | string {
  const slug = cleanSectionSlug(value);
  if (!slug) return 'Enter a URL segment, such as gallery, posts or services.';
  if (slug !== String(value ?? '').trim().toLowerCase()) {
    return 'Use lowercase letters, numbers and hyphens only.';
  }
  if (reservedSectionSlugs(configured).has(slug) && !allowedReserved.includes(slug)) {
    return `/${slug} is already used by the site. Choose another URL segment.`;
  }
  return true;
}

/** Validate that a section slug and label are non-empty and properly formatted. */
function validateRoute(
  section: ContentSectionKey,
  slug: string,
  label: string,
  singularLabel: string,
  enabled: boolean,
): ContentSectionRoute {
  if (!slug) {
    throw new Error(`Settings → Section routes → ${section} → URL segment is required.`);
  }
  if (slug !== cleanSectionSlug(slug)) {
    throw new Error(
      `Settings → Section routes → ${section} → URL segment must be one lowercase path segment.`,
    );
  }
  if (!label) {
    throw new Error(`Settings → Section routes → ${section} → Label is required.`);
  }

  return {
    enabled,
    label,
    singularLabel: singularLabel || DEFAULT_CONTENT_ROUTES[section].singularLabel,
    slug,
  };
}

/** Extract and validate a required section route from Settings. */
function requiredRoute(
  configured: any,
  section: ContentSectionKey,
): ContentSectionRoute {
  const value = configured?.[section];
  const slug = typeof value?.slug === 'string' ? value.slug.trim() : '';
  const label = typeof value?.label === 'string' ? value.label.trim() : '';
  const singularLabel =
    typeof value?.singularLabel === 'string' ? value.singularLabel.trim() : '';
  return validateRoute(section, slug, label, singularLabel, true);
}

/** Ensure all configured section routes have distinct URL slugs. */
function assertUniqueRoutes(routes: ContentRoutes): ContentRoutes {
  const slugs = new Set<string>();
  for (const route of Object.values(routes)) {
    if (slugs.has(route.slug)) {
      throw new Error('Settings → Section routes → URL segments must be unique.');
    }
    slugs.add(route.slug);
  }
  return routes;
}

/** Read explicit section routes from Settings; never invent a fallback. */
export function contentRoutes(settings: any): ContentRoutes {
  if (!settings || typeof settings !== 'object' || !settings.contentRoutes) {
    throw new Error('Settings → Section routes are required.');
  }

  const configured = settings.contentRoutes;
  return assertUniqueRoutes({
    projects: requiredRoute(configured, 'projects'),
    posts: {
      ...requiredRoute(configured, 'posts'),
      enabled: settings.postsEnabled !== false,
    },
    services: requiredRoute(configured, 'services'),
  });
}

/**
 * Read section routes for the public site. Missing route values use the stable
 * seeded paths so a build can render while Settings is still being populated;
 * explicitly configured invalid values still fail validation.
 */
export function contentRoutesWithDefaults(settings: any): ContentRoutes {
  const configured =
    settings && typeof settings === 'object' ? settings.contentRoutes : undefined;

  const route = (section: ContentSectionKey): ContentSectionRoute => {
    const fallback = DEFAULT_CONTENT_ROUTES[section];
    const value = configured?.[section];
    const slug =
      typeof value?.slug === 'string' && value.slug.trim()
        ? value.slug.trim()
        : fallback.slug;
    const label =
      typeof value?.label === 'string' && value.label.trim()
        ? value.label.trim()
        : fallback.label;
    const singularLabel =
      typeof value?.singularLabel === 'string' && value.singularLabel.trim()
        ? value.singularLabel.trim()
        : fallback.singularLabel;
    return validateRoute(section, slug, label, singularLabel, true);
  };

  return assertUniqueRoutes({
    projects: route('projects'),
    posts: {
      ...route('posts'),
      enabled: settings?.postsEnabled !== false,
    },
    services: route('services'),
  });
}

/** The section key whose public path contains `href`, when that section is off. */
export function disabledSectionForPath(
  href: string,
  routes: ContentRoutes,
): ContentSectionKey | null {
  if (typeof href !== 'string' || href.startsWith('//')) return null;
  const path = href.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  for (const section of Object.keys(routes) as ContentSectionKey[]) {
    if (routes[section].enabled !== false) continue;
    const base = sectionPath(section, routes);
    if (path === base || path.startsWith(`${base}/`)) return section;
  }
  return null;
}

/** Build the public path for a configurable section or one of its items. */
export function sectionPath(
  section: ContentSectionKey,
  routes: ContentRoutes,
  suffix = '',
): string {
  const clean = String(suffix).trim().replace(/^\/+|\/+$/g, '');
  return `/${routes[section].slug}${clean ? `/${clean}` : ''}`;
}

/** XML sitemap for one configured section, such as /threads-sitemap.xml. */
export function sectionSitemapPath(
  section: ContentSectionKey,
  routes: ContentRoutes,
): string {
  return `/${routes[section].slug}-sitemap.xml`;
}

/** News sitemap named after the configured Posts route. */
export function newsSitemapPath(
  routes: ContentRoutes,
): string {
  return `/${routes.posts.slug}-news-sitemap.xml`;
}

/** Return the content section key matching a URL path segment, or null if none matches. */
export function sectionForSegment(
  value: unknown,
  routes: ContentRoutes,
): ContentSectionKey | null {
  const segment = cleanSectionSlug(value);
  if (!segment) return null;
  if (segment === routes.projects.slug) return 'projects';
  if (segment === routes.posts.slug) return 'posts';
  if (segment === routes.services.slug) return 'services';
  return null;
}

/** Which configurable section does a CMS page document belong to? */
export function pageSectionKey(pageSlug: unknown): ContentSectionKey | null {
  const slug = cleanSectionSlug(pageSlug);
  for (const section of Object.keys(CONTENT_SECTION_PAGE_SLUGS) as ContentSectionKey[]) {
    if (slug === CONTENT_SECTION_PAGE_SLUGS[section]) return section;
  }
  return null;
}

/** Convert a requested public path into the page slug stored in the CMS.
 * Returns null when a section page's stable document slug is not a public URL
 * under the current Settings (for example `/posts` when the Posts route is
 * configured as `/threads`). */
export function pageLookupSlug(
  slug: string[],
  routes: ContentRoutes,
): string[] | null {
  const segment = cleanSectionSlug(slug[0]);
  const section = sectionForSegment(segment, routes);
  if (!section) {
    const isSectionPage = Object.values(CONTENT_SECTION_PAGE_SLUGS).includes(segment);
    return isSectionPage ? null : slug;
  }
  return [CONTENT_SECTION_PAGE_SLUGS[section], ...slug.slice(1)];
}

/** Canonical public path for a CMS page document. */
export function publicPagePath(
  pageSlug: unknown,
  routes: ContentRoutes,
): string {
  const raw = String(pageSlug ?? '')
    .toLowerCase()
    .trim()
    .replace(/^\/+|\/+$/g, '');
  if (!raw || raw === 'home') return '/';
  const section = pageSectionKey(raw);
  return section ? sectionPath(section, routes) : `/${raw}`;
}
