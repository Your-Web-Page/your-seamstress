export function canonicalPageSlug(value: string): string {
  return value.trim().replace(/^\/+|\/+$/g, '');
}

export function canonicalPagePath(value: string): string {
  const slug = canonicalPageSlug(value);
  return !slug || slug === 'home' ? '/' : `/${slug}`;
}
