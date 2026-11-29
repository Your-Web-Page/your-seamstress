/**
 * Payload CMS collection configuration for reusable text and link macros
 * used across rich-text content and email templates.
 */

import { APIError, type CollectionConfig } from 'payload';
import { publicReadAdminWrite } from '@/payload/access';
import { revalidateCmsMacros } from '@/lib/cache/cms-cache';
import { findMacroUsages, type MacroUsage } from '@/lib/macros/macro-usage';
import {
  MACRO_KEY_PATTERN,
  isSafeMacroHref,
  macroHref,
  normalizeMacroKey,
} from '@/lib/macros/macros';

/** Collection of reusable key-value macros with usage checks before deletion. */
export const Macros: CollectionConfig = {
  slug: 'macros',
  labels: { singular: 'Macro', plural: 'Macros' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'key', 'value', 'updatedAt'],
    description:
      'Reusable values for the website and emails. In email templates, use {{macros-key}}.',
  },
  access: publicReadAdminWrite,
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
        description: 'Use in emails as {{macros-key}}.',
      },
    },
    {
      name: 'value',
      type: 'text',
      required: true,
    },
    {
      name: 'link',
      type: 'group',
      label: 'Link (optional)',
      fields: [
        {
          name: 'url',
          type: 'text',
          validate: (value: unknown) =>
            !value || isSafeMacroHref(value)
              ? true
              : 'Use a URL starting with https://, http://, mailto:, tel: or /.',
        },
        {
          name: 'newTab',
          type: 'checkbox',
        },
      ],
    },
  ],
};
