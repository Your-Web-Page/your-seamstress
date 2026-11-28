/** Canonical public gallery route and legacy compatibility helpers. */
export const GALLERY_PAGE_SLUG = 'gallery';
export const GALLERY_PATH = '/gallery';

const LEGACY_GALLERY_PAGE_SLUG = 'our-work';
const LEGACY_GALLERY_PATH = '/our-work';

/** A database seeded before the rename can still hold the old page slug. */
export function canonicalPageSlug(value: string): string {
  const slug = value.trim().replace(/^\/+|\/+$/g, '');
  return slug === LEGACY_GALLERY_PAGE_SLUG ? GALLERY_PAGE_SLUG : slug;
}

export function canonicalPagePath(value: string): string {
  const slug = canonicalPageSlug(value);
  return !slug || slug === 'home' ? '/' : `/${slug}`;
}

/** Candidate slugs for a page lookup, newest name first. */
export function pageSlugCandidates(value: string): string[] {
  const slug = canonicalPageSlug(value);
  return slug === GALLERY_PAGE_SLUG ? [GALLERY_PAGE_SLUG, LEGACY_GALLERY_PAGE_SLUG] : [slug];
}

export function projectPath(slug: string): string {
  const clean = slug.trim().replace(/^\/+|\/+$/g, '');
  return `${GALLERY_PATH}/${clean}`;
}

/** Rewrite legacy gallery URLs held in CMS link fields and rich text. */
export function canonicalPublicHref(value: string): string {
  return value.replace(/^\/our-work(?=[/?#]|$)/, GALLERY_PATH);
}
