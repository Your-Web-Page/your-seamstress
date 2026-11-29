/** Module for services (payload/collections/Services.ts). */
﻿import type { CollectionConfig } from 'payload';
import { publicReadAdminWrite } from '@/payload/access';
import { cmsCollectionCacheHooks } from '@/lib/cache/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '@/lib/preview/live-preview';
import { slugField, makeSlugHook } from '@/payload/fields/slug';
import { macroEditor, macroRichText } from '@/payload/fields/macroEditor';
import { collectionLabels } from '@/lib/site/collection-labels';

/** Services. */
export const Services: CollectionConfig = {
  slug: 'services',
  labels: collectionLabels('services'),
  admin: {
    group: 'Services',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'sortOrder'],
    livePreview: {
      url: ({ data, req }) => livePreviewUrl({ data, collectionSlug: 'services', payload: req.payload }),
      breakpoints: livePreviewBreakpoints,
    },
  },
  access: publicReadAdminWrite,
  hooks: {
    ...cmsCollectionCacheHooks('services'),
    beforeValidate: [makeSlugHook('title')],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    macroRichText({
      name: 'short',
      required: true,
    }),
    {
      name: 'intro',
      type: 'richText',
      editor: macroEditor(),
      required: true,
    },
    {
      name: 'content',
      type: 'richText',
      editor: macroEditor(),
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
    slugField('title'),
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

