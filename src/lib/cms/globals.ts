/**
 * CMS query helpers for site-wide globals (settings, navigation, and footer).
 */

import { unstable_cache } from 'next/cache';
import { contentRoutesWithDefaults } from '@/lib/routing/content-routes';
import { resolveContact } from '@/lib/site/contact';
import { resolveMacrosInValue } from '@/lib/macros/macros';
import { getPayloadClient } from '@/lib/cms/client';
import { getCmsMacros } from '@/lib/cms/macros';

/** Query the Settings global from Payload and merge resolved macros, contact info, and route defaults. */
async function querySettings(draft = false): Promise<any> {
  const payload = await getPayloadClient();
  const [settings, macros] = await Promise.all([
    payload.findGlobal({ slug: 'settings', draft, depth: 1, overrideAccess: draft }),
    getCmsMacros(),
  ]);

  const resolved = resolveMacrosInValue(settings, macros);
  const contact = resolveContact(macros, resolved?.location);
  // The wordmark stays short on the site; SEO surfaces (meta titles, Open Graph
  // site name, JSON-LD name) use the fuller business name when one is set.
  const seoName =
    (typeof resolved?.seoName === 'string' ? resolved.seoName.trim() : '') ||
    (typeof resolved?.brand === 'string' ? resolved.brand.trim() : '');

  // Contact details live in Macros. They are merged back onto Settings so the
  // header, footer, JSON-LD, feeds and emails keep one stable shape.
  return {
    ...resolved,
    seoName,
    ...contact,
    contentRoutes: contentRoutesWithDefaults(resolved),
  };
}

const getCachedSettings = unstable_cache(() => querySettings(false), ['cms-global-settings'], {
  tags: ['global-settings'],
  revalidate: false,
});

/** Fetch Settings (with macros and contact details resolved) from the CMS or cache. */
export function getCmsSettings(draft = false): Promise<any> {
  return draft ? querySettings(true) : getCachedSettings();
}

/** Query a Payload global at depth 2 and resolve any inline macros. */
async function queryGlobalWithMacros(slug: 'navigation' | 'footer', draft = false): Promise<any> {
  const payload = await getPayloadClient();
  const [doc, macros] = await Promise.all([
    payload.findGlobal({ slug, draft, depth: 2, overrideAccess: draft }),
    getCmsMacros(),
  ]);
  return resolveMacrosInValue(doc, macros);
}

const getCachedNavigation = unstable_cache(
  () => queryGlobalWithMacros('navigation', false),
  ['cms-global-navigation'],
  { tags: ['global-navigation'], revalidate: false },
);

/** Fetch the site Navigation global (with macros resolved) from the CMS or cache. */
export function getCmsNavigation(draft = false): Promise<any> {
  return draft ? queryGlobalWithMacros('navigation', true) : getCachedNavigation();
}

const getCachedFooter = unstable_cache(
  () => queryGlobalWithMacros('footer', false),
  ['cms-global-footer'],
  { tags: ['global-footer'], revalidate: false },
);

/** Fetch the site Footer global (with macros resolved) from the CMS or cache. */
export function getCmsFooter(draft = false): Promise<any> {
  return draft ? queryGlobalWithMacros('footer', true) : getCachedFooter();
}
