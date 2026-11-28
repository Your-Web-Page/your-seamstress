import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { coerceLexical, coerceRichTextFields } from '../../lib/lexical/text';
import { STEP_RICH_TEXT_FIELDS, TEXT_ROW_FIELDS } from '../../lib/lexical/fields';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { slugField, makeSlugHook } from '../fields/slug';
import { macroEditor, macroRichText } from '../fields/macroEditor';

export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'sortOrder'],
    livePreview: {
      url: ({ data }) => livePreviewUrl({ data, collectionSlug: 'services' }),
      breakpoints: livePreviewBreakpoints,
    },
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    ...cmsCollectionCacheHooks('services'),
    beforeValidate: [makeSlugHook('title')],
    afterRead: [
      ({ doc }) => ({
        ...doc,
        intro: coerceLexical(doc.intro) as typeof doc.intro,
        short: coerceLexical(doc.short) as typeof doc.short,
        overview: coerceRichTextFields(doc.overview, TEXT_ROW_FIELDS),
        included: coerceRichTextFields(doc.included, TEXT_ROW_FIELDS),
        forWho: coerceRichTextFields(doc.forWho, TEXT_ROW_FIELDS),
        steps: coerceRichTextFields(doc.steps, STEP_RICH_TEXT_FIELDS),
      }),
    ],
  },
  fields: [
    slugField('title'),
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Optional image shown on service cards and its detail page.',
      },
    },
    macroRichText({
      name: 'short',
      required: true,
      admin: { description: 'One or two lines used on service cards.' },
    }),
    {
      name: 'metaDescription',
      type: 'textarea',
      required: true,
    },
    {
      name: 'intro',
      type: 'richText',
      editor: macroEditor(),
      required: true,
      admin: {
        description: 'Email addresses and phone numbers also become links automatically.',
      },
    },
    {
      name: 'content',
      type: 'richText',
      editor: macroEditor(),
      admin: {
        description: 'Supports links, lists, headings and images from the media library.',
      },
    },
    {
      name: 'overview',
      type: 'array',
      required: true,
      fields: [macroRichText({ name: 'text', required: true })],
    },
    {
      name: 'included',
      type: 'array',
      required: true,
      fields: [macroRichText({ name: 'text', required: true })],
    },
    {
      name: 'forWho',
      type: 'array',
      required: true,
      fields: [macroRichText({ name: 'text', required: true })],
    },
    {
      name: 'steps',
      type: 'array',
      required: true,
      fields: [
        macroRichText({ name: 'title', required: true }),
        macroRichText({ name: 'description', required: true }),
      ],
    },
  ],
  versions: { drafts: { autosave: true } },
};

