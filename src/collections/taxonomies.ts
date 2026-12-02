/**
 * Site-owned taxonomies.
 *
 * Core ships no content collections. The page collection and group pairs live
 * in `src/content/groups.ts`; this registry is derived from them, so a
 * taxonomy is registered because a group owns it, not because it appears in a
 * second list.
 */
import type { CollectionConfig } from 'payload';
import { siteGroups } from '@/content/groups';

/**
 * Every taxonomy a group collection points at, in group order. A taxonomy not
 * attached to a group has to be registered in `collections` itself; this
 * registry deliberately follows group ownership.
 */
export const siteTaxonomies: CollectionConfig[] = [
  ...new Map(
    siteGroups
      .flatMap((group) => group.taxonomies ?? [])
      .map((taxonomy) => [taxonomy.slug, taxonomy] as const),
  ).values(),
];
