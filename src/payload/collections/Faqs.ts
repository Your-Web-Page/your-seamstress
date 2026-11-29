/**
 * Payload CMS collection configuration for frequently asked questions.
 */

import type { CollectionConfig } from 'payload';
import { publicReadAdminWrite } from '@/payload/access';
import { cmsCollectionCacheHooks } from '@/lib/cache/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '@/lib/preview/live-preview';
import { macroEditor } from '@/payload/fields/macroEditor';

/** Collection of FAQ entries grouped by topic with draft and live-preview support. */
export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: {
    singular: 'FAQ',
    plural: 'FAQs',
  },
  admin: {
    group: 'Content',
    useAsTitle: 'question',
    defaultColumns: ['question', 'groupTitle', 'featuredOnHome', 'sortOrder'],
    livePreview: {
      url: ({ req }) => livePreviewUrl({ data: {}, collectionSlug: 'faqs', payload: req.payload }),
      breakpoints: livePreviewBreakpoints,
    },
  },
  access: publicReadAdminWrite,
  hooks: {
    ...cmsCollectionCacheHooks('faqs'),
  },
  fields: [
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
    },
    {
      name: 'keyId',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'featuredOnHome',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'sortOrder',
      type: 'number',
      admin: {
        position: 'sidebar',
      },
    },
  ],
  versions: { drafts: { autosave: true } },
};
