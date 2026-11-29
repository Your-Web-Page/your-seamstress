import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical';
import type { Block, Field } from 'payload';
import { coerceLexical } from '../../lib/lexical/text';

export const MACRO_INLINE_BLOCK: Block = {
  slug: 'macro',
  interfaceName: 'MacroInlineBlock',
  labels: { singular: 'Macro', plural: 'Macros' },
  admin: {
    group: 'Macros',
    disableBlockName: true,
  },
  fields: [
    {
      name: 'macro',
      type: 'relationship',
      relationTo: 'macros',
      required: true,
      admin: {
        description: 'Choose the macro whose current value should appear here.',
      },
    },
  ],
};

/** The shared rich-text editor with the macro inline block enabled. */
export function macroEditor() {
  return lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures,
      BlocksFeature({ inlineBlocks: [MACRO_INLINE_BLOCK] }),
    ],
  });
}

type MacroRichTextOptions = {
  name: string;
  required?: boolean;
  defaultValue?: string;
  admin?: { description?: string };
};

/** An editorial field that stores Lexical and always offers the macro block. */
export function macroRichText({
  name,
  required = false,
  defaultValue,
  admin,
}: MacroRichTextOptions): Field {
  return {
    name,
    type: 'richText',
    editor: macroEditor(),
    ...(required ? { required: true } : {}),
    ...(defaultValue ? { defaultValue: coerceLexical(defaultValue) } : {}),
    ...(admin?.description ? { admin: { description: admin.description } } : {}),
  } as Field;
}
