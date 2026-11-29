import type { CollectionSlug, Field, GroupField } from 'payload';
import { coerceLexical } from '../../lib/lexical/text';
import { validateLinkUrl } from '../../lib/links';
import { macroEditor } from './macroEditor';

export const LINK_COLLECTIONS: CollectionSlug[] = ['pages', 'services', 'projects', 'posts'];

interface LinkFieldOptions {
  /** Field name; defaults to `link`. */
  name?: string;
  /** Group label; defaults to `Link`. */
  label?: string;
  /** Show the free-text label. Turn off where the surrounding UI already supplies one. */
  withLabel?: boolean;
  /** Wrap the link in an enable checkbox so an unused optional link stays compact. */
  optional?: boolean;
  /** Help text shown on the link group. */
  description?: string;
}

/**
 * Reusable link field: pick a document from Pages, Services, Projects or Posts,
 * or provide a custom URL. Resolve at render time with `resolveLink` from `lib/links`.
 */
export function linkField({
  name = 'link',
  label = 'Link',
  withLabel = true,
  optional = false,
  description,
}: LinkFieldOptions = {}): GroupField {
  const fields: Field[] = [];

  const visible = (condition?: (data: any, siblingData: any) => boolean) => {
    if (!optional) return condition;
    return (data: any, siblingData: any) =>
      siblingData?.enabled === true && (condition ? condition(data, siblingData) : true);
  };

  if (optional) {
    fields.push({
      name: 'enabled',
      type: 'checkbox',
      label: 'Show this link',
      admin: {
        description: 'Leave unchecked to hide the link fields and the button on the page.',
      },
    });
  }

  if (withLabel) {
    fields.push({
      name: 'label',
      type: 'richText',
      label: 'Text to display',
      editor: macroEditor(),
      admin: {
        condition: visible(),
        description:
          'Leave blank to use the linked document title. Use the Macro block for live contact details; do not type a placeholder.',
      },
    });
  }

  fields.push(
    {
      name: 'type',
      type: 'select',
      label: 'Link to',
      required: true,
      defaultValue: 'internal',
      options: [
        { label: 'A page or entry', value: 'internal' },
        { label: 'A custom URL', value: 'external' },
      ],
      admin: { condition: visible() },
    },
    {
      name: 'internal',
      type: 'relationship',
      label: 'Page or entry',
      relationTo: LINK_COLLECTIONS,
      admin: {
        condition: visible((_, siblingData: any) => siblingData?.type !== 'external'),
      },
    },
    {
      name: 'url',
      type: 'richText',
      label: 'URL',
      editor: macroEditor(),
      admin: {
        condition: visible((_, siblingData: any) => siblingData?.type === 'external'),
        description:
          'Type a full URL or site path, or insert a Macro block to use its link URL. The link follows the Macro when its URL changes.',
      },
      hooks: {
        // Existing links were saved as plain URL strings. Convert them on read
        // and on the next write so the rich-text editor can open them.
        afterRead: [({ value }) => coerceLexical(value)],
        beforeChange: [({ value }) => coerceLexical(value)],
      },
      validate: validateLinkUrl,
    },
    {
      name: 'newTab',
      type: 'checkbox',
      label: 'Open in new tab',
      defaultValue: false,
      admin: { condition: visible() },
    },
  );

  return {
    name,
    type: 'group',
    label,
    ...(description ? { admin: { description } } : {}),
    fields,
  };
}
