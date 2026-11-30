/**
 * The cache layer now lives in `@yourweb/core`.
 *
 * This re-export keeps every existing `@/lib/cache/cms-cache` import working
 * while the implementation moves out of the site repository.
 */
export * from '@yourweb/core/cache';
