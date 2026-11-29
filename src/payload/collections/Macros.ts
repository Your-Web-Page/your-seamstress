import { APIError, type CollectionConfig } from 'payload';
import { revalidateCmsMacros } from '../../lib/cms-cache';
import { findMacroUsages, type MacroUsage } from '../../lib/macro-usage';
import {
  MACRO_KEY_PATTERN,
  isSafeMacroHref,
  macroHref,
  normalizeMacroKey,
} from '../../lib/macros';

export const Macros: CollectionConfig = {
  slug: 'macros',
  labels: { singular: 'Macro', plural: 'Macros' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'key', 'value', 'updatedAt'],
    description:
      'Reusable values for the website and emails. In email templates, use {{macros-key}} — for example {{macros-phone}}. A macro cannot be deleted while content still uses it.',
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        let next = data?.key ? { ...data, key: normalizeMacroKey(data.key) } : data;
        const value = typeof next?.value === 'string' ? next.value : '';
        const key = typeof next?.key === 'string' ? next.key : '';
        const linkUrl = typeof next?.link?.url === 'string' ? next.link.url.trim() : '';
        const syncableLink =
          /^(tel|mailto):/i.test(linkUrl) ||
          (key === 'address' && /^https?:\/\/(?:www\.)?google\.[^/]+\/maps/i.test(linkUrl));

        // Keep a tel:/mailto: link in sync when the value changes. Address map
        // links become an address search, so the pin stays in Settings only.
        if (value && linkUrl && syncableLink) {
          const href = macroHref({ key, value, url: linkUrl });
          if (href) {
            next = { ...next, link: { ...(next?.link ?? {}), url: href } };
          }
        }

        return next;
      },
    ],
    afterChange: [
      ({ doc }) => {
        revalidateCmsMacros();
        return doc;
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const macro = await req.payload.findByID({
          collection: 'macros',
          id,
          depth: 0,
          overrideAccess: true,
        });

        let usages: MacroUsage[];
        try {
          usages = await findMacroUsages(req.payload, {
            id: macro.id,
            key: normalizeMacroKey(macro.key),
          });
        } catch {
          throw new APIError(
            'Could not check where this macro is used, so it was not deleted. Please try again.',
            500,
          );
        }

        if (!usages.length) return;

        const shown = usages
          .slice(0, 5)
          .map((usage) => usage.location)
          .join('; ');
        const more = usages.length > 5 ? ` plus ${usages.length - 5} more` : '';

        throw new APIError(
          `The “${macro.title || macro.key}” macro is still used in ${usages.length} ${usages.length === 1 ? 'entry' : 'entries'}: ${shown}${more}. Remove those macro blocks before deleting it.`,
          400,
        );
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidateCmsMacros();
        return doc;
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: {
        description: 'Human name shown in this collection, for example “Phone”.',
      },
    },
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: (value: unknown) =>
        typeof value === 'string' && MACRO_KEY_PATTERN.test(value)
          ? true
          : 'Use lowercase letters, numbers, hyphens or underscores, starting with a letter or number.',
      admin: {
        description:
          'Stable identifier for this macro. In emails, use it as {{macros-key}}. Keep it stable after content starts using it.',
      },
    },
    {
      name: 'value',
      type: 'text',
      required: true,
      admin: {
        description:
          'The text inserted by the macro block, for example the phone number or the shop address.',
      },
    },
    {
      name: 'link',
      type: 'group',
      label: 'Link (optional)',
      admin: {
        description:
          'Leave the URL empty for plain text. With a URL, rich-text uses the value as a link label.',
      },
      fields: [
        {
          name: 'url',
          type: 'text',
          validate: (value: unknown) =>
            !value || isSafeMacroHref(value)
              ? true
              : 'Use a URL starting with https://, http://, mailto:, tel: or /.',
          admin: {
            description: 'Examples: mailto:info@example.com or tel:+19025551234.',
          },
        },
        {
          name: 'newTab',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Open the link in a new tab when the macro is used as a link.',
          },
        },
      ],
    },
  ],
};
