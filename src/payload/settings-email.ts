/**
 * Site-owned email settings.
 *
 * The address lives on the Settings global, and the Email macro mirrors it so
 * contact links, form recipients and post reply-to addresses all follow one
 * editable field. Core has no address of its own.
 */
import type { CollectionConfig, Field, GlobalConfig, Payload, PayloadRequest } from 'payload';
import { textToLexical } from '@your-web-page/yourweb-core/payload/seed/lib/lexical';
import { SUBSCRIBER_EMAIL_TOKEN_HELP } from '@your-web-page/yourweb-core/lib/posts/template';
import { coreAdminComponents } from '@your-web-page/yourweb-core/payload/components/paths';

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

/** The Email tab appended to the core Social Integration global. */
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
        },
        {
          name: 'title',
          type: 'text' as const,
          label: 'Title',
          admin: {
            condition: (_data: unknown, siblingData: any) => siblingData?.enabled === true,
            description: 'Use {{title}} to insert the Post title.',
          },
        },
        {
          name: 'fromName',
          type: 'text' as const,
          label: 'From name',
          admin: {
            condition: (_data: unknown, siblingData: any) => siblingData?.enabled === true,
          },
        },
        {
          name: 'fromEmail',
          type: 'email' as const,
          label: 'From email',
          admin: {
            condition: (_data: unknown, siblingData: any) => siblingData?.enabled === true,
          },
        },
        {
          type: 'collapsible' as const,
          label: 'Email template',
          admin: {
            condition: (_data: unknown, siblingData: any) => siblingData?.enabled === true,
            initCollapsed: true,
          },
          fields: [
            {
              name: 'template',
              type: 'code' as const,
              label: 'HTML',
              admin: {
                description: `Tokens: ${SUBSCRIBER_EMAIL_TOKEN_HELP}, plus {{macros-key}}.`,
                language: 'html' as const,
              },
            },
            {
              name: 'templatePreview',
              type: 'ui' as const,
              admin: {
                components: { Field: coreAdminComponents.emailTemplateRenderer },
              },
            },
          ],
        },
      ],
    },
  ],
};

/** Require the site-owned Email fields when email is enabled. */
function validateSocialEmail({ data }: { data?: Record<string, unknown> }): Record<string, unknown> | undefined {
  const email = data?.email as
    | { enabled?: boolean; title?: unknown; fromName?: unknown; fromEmail?: unknown; template?: unknown }
    | undefined;
  if (email?.enabled !== true) return data;

  const missing = [
    ['Title', email.title],
    ['From name', email.fromName],
    ['From email', email.fromEmail],
    ['Email template', email.template],
  ]
    .filter(([, value]) => !(typeof value === 'string' && value.trim()))
    .map(([label]) => label);

  if (missing.length) {
    throw new Error(
      `${missing.join(', ')} ${missing.length === 1 ? 'is' : 'are'} required when email is enabled.`,
    );
  }

  return data;
}

/** Move the Email whole tab from core into this site. */
export function withSocialEmail(globals: GlobalConfig[]): GlobalConfig[] {
  return globals.map((global) => {
    if (global.slug !== 'social-integration') return global;

    const fields = global.fields.map((field) =>
      field.type === 'tabs'
        ? { ...field, tabs: [socialEmailTab as any, ...field.tabs] }
        : field,
    );
    const hooks = global.hooks ?? {};

    return {
      ...global,
      fields: fields.some((field) => field.type === 'tabs')
        ? fields
        : [...fields, { type: 'tabs' as const, tabs: [socialEmailTab as any] }],
      hooks: {
        ...hooks,
        beforeValidate: [...(hooks.beforeValidate ?? []), validateSocialEmail],
      },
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
