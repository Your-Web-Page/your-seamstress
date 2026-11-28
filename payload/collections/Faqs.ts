import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { coerceLexical } from '../../lib/lexical/text';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { macroEditor } from '../fields/macroEditor';

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: {
    singular: 'FAQ',
    plural: 'FAQs',
  },
  admin: {
    useAsTitle: 'question',
    defaultColumns: ['question', 'groupTitle', 'featuredOnHome', 'sortOrder'],
    livePreview: {
      url: () => livePreviewUrl({ data: {}, collectionSlug: 'faqs' }),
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
    ...cmsCollectionCacheHooks('faqs'),
    afterRead: [({ doc }) => ({ ...doc, answer: coerceLexical(doc.answer) as typeof doc.answer })],
  },
  fields: [
    {
      name: 'keyId',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'groupTitle',
      type: 'select',
      required: true,
      options: ['General', 'Tailoring', 'Embroidery'],
    },
    {
      name: 'question',
      type: 'text',
      required: true,
    },
    {
      name: 'answer',
      type: 'richText',
      editor: macroEditor(),
      required: true,
      admin: {
        description: 'Email addresses and phone numbers also become links automatically.',
      },
    },
    {
      name: 'featuredOnHome',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
  ],
  versions: { drafts: { autosave: true } },
};
