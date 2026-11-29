/**
 * CMS query helpers for fetching, normalizing, and caching site macro definitions.
 */

import { unstable_cache } from 'next/cache';
import type { Payload } from 'payload';
import { normalizeMacroKey, type MacroDefinition, type MacroMap } from '@/lib/macros/macros';

/** Normalize a raw CMS macro document into a MacroDefinition, or return null if invalid. */
function toMacro(value: unknown): MacroDefinition | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const doc = value as Record<string, unknown>;
  const key = normalizeMacroKey(doc.key);
  const macroValue = typeof doc.value === 'string' ? doc.value.trim() : '';
  if (!key || !macroValue) return null;

  const link =
    doc.link && typeof doc.link === 'object' && !Array.isArray(doc.link)
      ? (doc.link as Record<string, unknown>)
      : {};

  return {
    ...(doc.id !== undefined && doc.id !== null ? { id: String(doc.id) } : {}),
    key,
    value: macroValue,
    ...(typeof doc.title === 'string' && doc.title.trim() ? { title: doc.title.trim() } : {}),
    ...(typeof link.url === 'string' && link.url.trim() ? { url: link.url.trim() } : {}),
    ...(typeof link.newTab === 'boolean' ? { newTab: link.newTab } : {}),
  };
}

/** Converts an array of raw CMS macro documents into a keyed MacroMap. */
export function macrosFromDocs(docs: unknown[]): MacroMap {
  const macros: MacroMap = {};
  for (const doc of docs) {
    const macro = toMacro(doc);
    if (macro) macros[macro.key] = macro;
  }
  return macros;
}

/** Raw query used by email jobs, which do not run inside a Next request. */
export async function queryMacroMap(payload: Payload): Promise<MacroMap> {
  const result = await payload.find({
    collection: 'macros',
    limit: 200,
    pagination: false,
    depth: 0,
    overrideAccess: false,
  });
  return macrosFromDocs(result.docs);
}

const getCachedMacroMap = unstable_cache(
  async () => {
    // Keep the Payload config out of modules that only need the raw query
    // helper (email jobs and their tests), so importing it does not require a
    // full database configuration.
    const { getPayloadClient } = await import('@/lib/cms/client');
    return queryMacroMap(await getPayloadClient());
  },
  ['cms-macros'],
  { tags: ['collection-macros'], revalidate: false },
);

/**
 * Returns all published macros as a keyed map, served from the Next.js cache.
 * Draft mode and email jobs bypass the cache via `queryMacroMap`.
 */
export function getCmsMacros(): Promise<MacroMap> {
  return getCachedMacroMap();
}
