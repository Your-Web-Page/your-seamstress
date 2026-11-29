/** Module for ids (lib/schema/ids.ts). */
import { getBaseUrl } from '@/lib/seo/seo';

/** Canonical JSON-LD `@id` for the site's Organization node. */
export function organizationId(): string {
  return `${getBaseUrl()}/#organization`;
}

/** Canonical JSON-LD `@id` for the site's WebSite node. */
export function websiteId(): string {
  return `${getBaseUrl()}/#website`;
}
