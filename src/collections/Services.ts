/** Module for services (payload/collections/Services.ts). */
﻿import type { CollectionConfig } from 'payload';
import { isAuthenticated } from '@your-web-page/yourweb-core/payload/access';
import { cmsCollectionCacheHooks } from '@your-web-page/yourweb-core/cache';
import { livePreviewBreakpoints, livePreviewUrl } from '@your-web-page/yourweb-core/lib/preview/live-preview';
import { slugField, makeSlugHook } from '@your-web-page/yourweb-core/payload/fields/slug';
import { macroEditor } from '@your-web-page/yourweb-core/payload/fields/macroEditor';
import {
  macroField,
  macroTextareaField,
  macroTextField,
} from '@your-web-page/yourweb-core/payload/fields/macroField';
import { collectionLabels } from '@your-web-page/yourweb-core/lib/site/collection-labels';
import { isSectionEnabled } from '@your-web-page/yourweb-core/lib/site/section-flags';

/** Services. */
export const Services: CollectionConfig = {
  slug: 'services',
  custom: { cmsCacheHooks: true },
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
  access: {
    // Public reads stay available so sitemaps and previews can still resolve
    // documents while the section is off; the switch removes them from every
    // public surface and closes writes.
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: (args) => isSectionEnabled('services') && isAuthenticated(args),
    update: (args) => isSectionEnabled('services') && isAuthenticated(args),
    delete: (args) => isSectionEnabled('services') && isAuthenticated(args),
  },
  hooks: {
    ...cmsCollectionCacheHooks('services'),
    beforeValidate: [makeSlugHook('title')],
  },
  fields: [
    macroTextField({ name: 'title', required: true }),
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    macroTextareaField({
      name: 'short',
      required: true,
    }),
    macroTextareaField({
      name: 'intro',
      required: true,
    }),
    macroField({
      name: 'content',
      type: 'richText',
      editor: macroEditor(),
    }),
    {
      name: 'overview',
      type: 'array',
      required: true,
      fields: [macroTextareaField({ name: 'text', required: true })],
    },
    {
      name: 'included',
      type: 'array',
      required: true,
      fields: [macroTextareaField({ name: 'text', required: true })],
    },
    {
      name: 'forWho',
      type: 'array',
      required: true,
      fields: [macroTextareaField({ name: 'text', required: true })],
    },
    {
      name: 'steps',
      type: 'array',
      required: true,
      fields: [
        macroTextField({ name: 'title', required: true }),
        macroTextareaField({ name: 'description', required: true }),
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

