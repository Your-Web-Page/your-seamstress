/**
 * Site-owned email settings.
 *
 * The address lives on the Settings global, and the Email macro mirrors it so
 * contact links, form recipients and post reply-to addresses all follow one
 * editable field. Core has no address of its own.
 */
import type { CollectionConfig, Field, GlobalConfig, Payload, PayloadRequest } from 'payload';
import { textToLexical } from '@your-web-page/yourweb-core/payload/seed/lib/lexical';

/** The email group appended to Settings → General. */
const emailFields: Field = {
  type: 'group',
  name: 'email',
  label: 'Email',
  fields: [
    {
      name: 'address',
      type: 'email',
      label: 'Contact and notification email',
      required: true,
      admin: {
        description:
          'Used for contact links and form notifications. Saving here updates the Email macro.',
      },
    },
  ],
};

/** Append the email group to the first tab, leaving every other field alone. */
function appendEmailFields(fields: Field[]): Field[] {
  let added = false;
  const next = fields.map((field) => {
    if (field.type !== 'tabs' || added) return field;
    added = true;
    return {
      ...field,
      tabs: field.tabs.map((tab, index) =>
        index === 0 ? { ...tab, fields: [...tab.fields, emailFields] } : tab,
      ),
    };
  });
  return added ? next : [...fields, emailFields];
}

/** A conservative address check; Payload still validates the field itself. */
const EMAIL_ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Mirror a Settings email edit onto the existing Email macro. */
export async function syncSettingsEmailMacro({
  doc,
  req,
}: {
  doc?: Record<string, unknown> | null;
  req: PayloadRequest;
}): Promise<void> {
  const email = doc?.email as { address?: unknown } | undefined;
  const address = typeof email?.address === 'string' ? email.address.trim() : '';
  if (!address) return;

  const existing = await req.payload.find({
    collection: 'macros',
    where: { key: { equals: 'email' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const macro = existing.docs[0];
  if (!macro) return;
  if (macro.value === address) return;

  await req.payload.update({
    collection: 'macros',
    id: macro.id,
    data: {
      value: address,
      link: {
        type: 'external',
        url: textToLexical(`mailto:${address}`),
        newTab: false,
      },
    },
    overrideAccess: true,
  });
}

/**
 * The Email tab appended to the core Social Integration global.
 *
 * Social Integration is the site-wide switch and connection page. The
 * subject, sender and HTML now live on each group's Publishing defaults page.
 */
const socialEmailTab = {
  label: 'Email',
  fields: [
    {
      name: 'email',
      type: 'group' as const,
      label: 'Email',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox' as const,
          label: 'Enable email',
          defaultValue: true,
          admin: {
            description:
              'The site-wide switch. Each group also has its own email switch under its Publishing defaults.',
          },
        },
        // Kept only so an existing site keeps its old email copy until the
        // publishing defaults are seeded or saved. These are not editable here.
        { name: 'title', type: 'text' as const, admin: { hidden: true } },
        { name: 'fromName', type: 'text' as const, admin: { hidden: true } },
        { name: 'fromEmail', type: 'email' as const, admin: { hidden: true } },
        { name: 'template', type: 'code' as const, admin: { hidden: true } },
      ],
    },
  ],
};

/** Move the Email whole tab from core into this site. */
export function withSocialEmail(globals: GlobalConfig[]): GlobalConfig[] {
  return globals.map((global) => {
    if (global.slug !== 'social-integration') return global;

    const fields = global.fields.map((field) =>
      field.type === 'tabs'
        ? { ...field, tabs: [socialEmailTab as any, ...field.tabs] }
        : field,
    );
    return {
      ...global,
      fields: fields.some((field) => field.type === 'tabs')
        ? fields
        : [...fields, { type: 'tabs' as const, tabs: [socialEmailTab as any] }],
    };
  });
}

/** Add Settings → Email and keep the Email macro in step with it. */
export function withSettingsEmail(globals: GlobalConfig[]): GlobalConfig[] {
  return globals.map((global) => {
    if (global.slug !== 'settings') return global;

    const hooks = global.hooks ?? {};
    return {
      ...global,
      fields: appendEmailFields(global.fields),
      hooks: {
        ...hooks,
        afterChange: [...(hooks.afterChange ?? []), syncSettingsEmailMacro],
      },
    };
  });
}

/** Mirror an Email macro edit back onto Settings so the two never disagree. */
export async function syncMacroToSettingsEmail({
  doc,
  req,
}: {
  doc?: Record<string, unknown> | null;
  req: PayloadRequest;
}): Promise<void> {
  if (doc?.key !== 'email') return;
  const address = typeof doc.value === 'string' ? doc.value.trim() : '';
  // A malformed macro value must not make the macro save fail validation here.
  if (!EMAIL_ADDRESS.test(address)) return;

  const settings = (await req.payload.findGlobal({
    slug: 'settings',
    depth: 0,
    overrideAccess: true,
  })) as { email?: { address?: unknown } } | null;
  if (settings?.email?.address === address) return;

  await req.payload.updateGlobal({
    slug: 'settings',
    // Site-owned Settings field; generated Settings types do not know it yet.
    data: { email: { address } } as any,
    overrideAccess: true,
  });
}

/** Apply the macro-to-Settings sync to the core macros collection. */
export function withEmailMacroSync(collections: CollectionConfig[]): CollectionConfig[] {
  return collections.map((collection) => {
    if (collection.slug !== 'macros') return collection;
    const hooks = collection.hooks ?? {};
    return {
      ...collection,
      hooks: {
        ...hooks,
        afterChange: [...(hooks.afterChange ?? []), syncMacroToSettingsEmail],
      },
    };
  });
}

/**
 * Fill an empty Settings email from the existing Email macro on boot.
 *
 * Existing databases predate the Settings field; without this, forms keep
 * using the macro while the new field shows blank until someone re-seeds.
 */
export async function backfillSettingsEmail(payload: Payload): Promise<void> {
  const settings = (await payload.findGlobal({
    slug: 'settings',
    depth: 0,
    overrideAccess: true,
  })) as { email?: { address?: unknown } } | null;
  const current =
    typeof settings?.email?.address === 'string' ? settings.email.address.trim() : '';
  if (current) return;

  const macros = await payload.find({
    collection: 'macros',
    where: { key: { equals: 'email' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const address = macros.docs[0]?.value;
  if (typeof address !== 'string' || !EMAIL_ADDRESS.test(address.trim())) return;

  await payload.updateGlobal({
    slug: 'settings',
    data: { email: { address: address.trim() } } as any,
    overrideAccess: true,
  });
}
