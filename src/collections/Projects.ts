/** Module for projects (payload/collections/Projects.ts). */
import type { CollectionConfig } from 'payload';
import { isAuthenticated } from '@your-web-page/yourweb-core/payload/access';
import { cmsCollectionCacheHooks } from '@your-web-page/yourweb-core/cache';
import { livePreviewBreakpoints, livePreviewUrl } from '@your-web-page/yourweb-core/lib/preview/live-preview';
import { slugField, makeSlugHook } from '@your-web-page/yourweb-core/payload/fields/slug';
import {
  macroTextareaField,
  macroTextField,
} from '@your-web-page/yourweb-core/payload/fields/macroField';
import { collectionLabels } from '@your-web-page/yourweb-core/lib/site/collection-labels';
import { isSectionEnabled } from '@your-web-page/yourweb-core/lib/site/section-flags';

/** Projects. */
export const Projects: CollectionConfig = {
  slug: 'projects',
  custom: { cmsCacheHooks: true },
  labels: collectionLabels('projects'),
  admin: {
    group: 'Projects',
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'sortOrder'],
    livePreview: {
      url: ({ data, req }) => livePreviewUrl({ data, collectionSlug: 'projects', payload: req.payload }),
      breakpoints: livePreviewBreakpoints,
    },
  },
  access: {
    // Public reads stay available so sitemaps and previews can still resolve
    // documents while the section is off; the switch removes them from every
    // public surface and closes writes.
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: (args) => isSectionEnabled('projects') && isAuthenticated(args),
    update: (args) => isSectionEnabled('projects') && isAuthenticated(args),
    delete: (args) => isSectionEnabled('projects') && isAuthenticated(args),
  },
  hooks: {
    ...cmsCollectionCacheHooks('projects'),
    beforeValidate: [makeSlugHook('title')],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            macroTextField({ name: 'title', required: true }),
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'video',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'Optional. A short clip of the piece that plays below the photo. Use a video from the media library.',
              },
            },
            {
              name: 'type',
              type: 'relationship',
              relationTo: 'project-types',
              required: true,
              admin: {
                allowCreate: true,
                allowEdit: true,
              },
            },
            {
              name: 'tags',
              type: 'array',
              required: true,
              fields: [macroTextField({ name: 'tag', required: true })],
            },
            macroTextField({ name: 'role', required: true }),
            macroTextareaField({ name: 'summary', required: true }),
            macroTextareaField({ name: 'challenge', required: true }),
            macroTextareaField({ name: 'approach', required: true }),
            {
              name: 'outcomes',
              type: 'array',
              required: true,
              fields: [macroTextareaField({ name: 'text', required: true })],
            },
          ],
        },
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
