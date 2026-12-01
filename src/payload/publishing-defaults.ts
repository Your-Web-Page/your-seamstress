/**
 * One-time defaults for every publishing group.
 *
 * Existing databases predate the per-group publishing pages: Posts may have
 * switches but no copy, and Projects may have no saved page at all. The seed
 * covers fresh installs; this migration brings an existing database to the same
 * state once, then records a version on each page so it never overwrites edits
 * made later.
 */
import type { Field, GlobalConfig, Payload } from 'payload';
import { publishingSettingsSlug } from '@your-web-page/yourweb-core/lib/publishing/defaults';
import { COMPANY } from '@/content/seed/company';
import { SUBSCRIBER_EMAIL_HTML } from '@/content/seed/email';
import {
  PUBLISHING_DEFAULTS,
  PUBLISHING_DEFAULTS_VERSION,
} from '@/content/seed/globals';
import { MACROS } from '@/content/seed/macros';

/** Record which defaults a publishing page has already received. */
export function withPublishingSetupFields(globals: GlobalConfig[]): GlobalConfig[] {
  return globals.map((global) =>
    global.slug.startsWith('publishing-')
      ? {
          ...global,
          fields: [
            ...global.fields,
            {
              name: 'defaultsVersion',
              type: 'number',
              admin: { hidden: true, readOnly: true },
            } as Field,
          ],
        }
      : global,
  );
}

/** Merge the seeded defaults into one saved publishing page. */
function defaultsForPage(
  current: Record<string, any> | null,
  group: (typeof PUBLISHING_DEFAULTS)[keyof typeof PUBLISHING_DEFAULTS],
): Record<string, any> {
  const data: Record<string, any> = {
    enabled: true,
    defaultsVersion: PUBLISHING_DEFAULTS_VERSION,
  };

  for (const [field, seeded] of Object.entries(group.placements)) {
    const existing = (current?.[field] ?? {}) as Record<string, any>;
    const text = String(existing.text ?? '').trim()
      ? existing.text
      : (seeded as { text?: string }).text;
    data[field] = {
      ...existing,
      enabled: true,
      ...(text ? { text } : {}),
    };
  }

  if ('email' in group) {
    const existing = (current?.email ?? {}) as Record<string, any>;
    data.email = {
      ...existing,
      enabled: true,
      fromEmail: String(existing.fromEmail ?? '').trim() || COMPANY.email,
      fromName: COMPANY.seoName,
      subject: String(existing.subject ?? '').trim() || '{{title}}',
      template: String(existing.template ?? '').trim() || SUBSCRIBER_EMAIL_HTML,
    };
  }

  return data;
}

/** Create the Site name macro on a database that predates it. */
async function ensureSiteNameMacro(payload: Payload): Promise<void> {
  const existing = await payload.find({
    collection: 'macros',
    where: { key: { equals: 'site-name' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs.length) return;

  const macro = MACROS.find((candidate) => candidate.key === 'site-name');
  if (!macro) return;

  await payload.create({
    collection: 'macros',
    data: macro as any,
    overrideAccess: true,
  });
}

/** Open the site-wide email switch alongside each group's email switch. */
async function ensureEmailEnabled(payload: Payload): Promise<void> {
  const social = (await payload.findGlobal({
    slug: 'social-integration',
    depth: 0,
    overrideAccess: true,
  })) as { email?: { enabled?: boolean } } | null;
  if (social?.email?.enabled) return;

  await payload.updateGlobal({
    slug: 'social-integration',
    data: { email: { enabled: true } } as never,
    overrideAccess: true,
  });
}

/** Apply the seeded publishing defaults to every group that has not got them. */
export async function ensurePublishingDefaults(payload: Payload): Promise<void> {
  const settings = (await payload.findGlobal({
    slug: 'settings',
    depth: 0,
    overrideAccess: true,
  })) as { id?: unknown } | null;
  // Payload returns a default object even when nothing is saved, so the id is
  // what proves the database has been set up. A fresh database gets these
  // defaults from the seed; writing them here would race the first creation of
  // the publishing globals (and their versions collections).
  if (!settings?.id) return;

  try {
    await ensureEmailEnabled(payload);
  } catch (error) {
    payload.logger.error(
      { err: error },
      '[publishing-defaults] could not open the site-wide email switch',
    );
  }

  for (const [collection, group] of Object.entries(PUBLISHING_DEFAULTS)) {
    const slug = publishingSettingsSlug(collection);
    try {
      const current = (await payload.findGlobal({
        slug: slug as never,
        depth: 0,
        overrideAccess: true,
      })) as Record<string, any> | null;

      if ((current?.defaultsVersion ?? 0) >= PUBLISHING_DEFAULTS_VERSION) continue;

      await payload.updateGlobal({
        slug: slug as never,
        data: defaultsForPage(current, group),
        overrideAccess: true,
      });
      payload.logger.info(
        `[publishing-defaults] applied v${PUBLISHING_DEFAULTS_VERSION} to ${slug}`,
      );
    } catch (error) {
      payload.logger.error(
        { err: error },
        `[publishing-defaults] failed to apply v${PUBLISHING_DEFAULTS_VERSION} to ${slug}`,
      );
    }
  }

  try {
    await ensureSiteNameMacro(payload);
  } catch (error) {
    payload.logger.error({ err: error }, '[publishing-defaults] could not create the site-name macro');
  }
}
