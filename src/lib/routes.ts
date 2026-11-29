/** Strip leading and trailing slashes from a page slug. */
export function canonicalPageSlug(value: string): string {
  return value.trim().replace(/^\/+|\/+$/g, '');
}

/** Convert a page slug into its public root-relative path (`home` becomes `/`). */
export function canonicalPagePath(value: string): string {
  const slug = canonicalPageSlug(value);
  return !slug || slug === 'home' ? '/' : `/${slug}`;
}
