/**
 * The section route model now lives in `@yourweb/core` because the cache layer
 * depends on it.
 *
 * This re-export keeps existing site imports working during the migration.
 */
export * from '@yourweb/core/routing';
