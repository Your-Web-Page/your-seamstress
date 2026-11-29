import { unstable_cache } from 'next/cache';
import { contentRoutesWithDefaults } from '@/lib/content-routes';
import { resolveContact } from '@/lib/contact';
import { resolveMacrosInValue } from '@/lib/macros';
import { getPayloadClient } from './client';
import { getCmsMacros } from './macros';

async function querySettings(draft = false): Promise<any> {
  const payload = await getPayloadClient();
  const [settings, macros] = await Promise.all([
    payload.findGlobal({ slug: 'settings', draft, depth: 1, overrideAccess: draft }),
    getCmsMacros(),
  ]);

  const resolved = resolveMacrosInValue(settings, macros);
  const contact = resolveContact(macros, resolved?.location);

  // Contact details live in Macros. They are merged back onto Settings so the
  // header, footer, JSON-LD, feeds and emails keep one stable shape.
  return {
    ...resolved,
    ...contact,
    contentRoutes: contentRoutesWithDefaults(resolved),
  };
}

const getCachedSettings = unstable_cache(() => querySettings(false), ['cms-global-settings'], {
  tags: ['global-settings'],
  revalidate: false,
});

export function getCmsSettings(draft = false): Promise<any> {
  return draft ? querySettings(true) : getCachedSettings();
}

async function queryNavigation(draft = false): Promise<any> {
  const payload = await getPayloadClient();
  const [navigation, macros] = await Promise.all([
    payload.findGlobal({ slug: 'navigation', draft, depth: 2, overrideAccess: draft }),
    getCmsMacros(),
  ]);
  return resolveMacrosInValue(navigation, macros);
}

const getCachedNavigation = unstable_cache(() => queryNavigation(false), ['cms-global-navigation'], {
  tags: ['global-navigation'],
  revalidate: false,
});

export function getCmsNavigation(draft = false): Promise<any> {
  return draft ? queryNavigation(true) : getCachedNavigation();
}

async function queryFooter(draft = false): Promise<any> {
  const payload = await getPayloadClient();
  const [footer, macros] = await Promise.all([
    payload.findGlobal({ slug: 'footer', draft, depth: 2, overrideAccess: draft }),
    getCmsMacros(),
  ]);
  return resolveMacrosInValue(footer, macros);
}

const getCachedFooter = unstable_cache(() => queryFooter(false), ['cms-global-footer'], {
  tags: ['global-footer'],
  revalidate: false,
});

export function getCmsFooter(draft = false): Promise<any> {
  return draft ? queryFooter(true) : getCachedFooter();
}
