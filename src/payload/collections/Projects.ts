import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { slugField, makeSlugHook } from '../fields/slug';
import { macroEditor, macroRichText } from '../fields/macroEditor';
import { collectionLabels } from '../../lib/collection-labels';

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: collectionLabels('projects'),
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'sortOrder'],
    livePreview: {
      url: ({ data, req }) => livePreviewUrl({ data, collectionSlug: 'projects', payload: req.payload }),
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
    ...cmsCollectionCacheHooks('projects'),
    beforeValidate: [makeSlugHook('title')],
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
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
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
              admin: {
                description:
                  'Optional image shown on project cards and its detail page. Social posts fall back to the SEO image, Settings image, then the default OG image.',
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
                description:
                  'Add, rename or edit types here. Renaming a type updates every project filed under it.',
              },
            },
            {
              name: 'tags',
              type: 'array',
              required: true,
              fields: [
                {
                  name: 'tag',
                  type: 'text',
                  required: true,
                },
              ],
            },
            macroRichText({ name: 'role', required: true }),
            {
              name: 'summary',
              type: 'richText',
              editor: macroEditor(),
              required: true,
            },
            {
              name: 'challenge',
              type: 'richText',
              editor: macroEditor(),
              required: true,
            },
            {
              name: 'approach',
              type: 'richText',
              editor: macroEditor(),
              required: true,
            },
            {
              name: 'outcomes',
              type: 'array',
              required: true,
              fields: [macroRichText({ name: 'text', required: true })],
            },
          ],
        },
        {
          label: 'Publishing',
          fields: [
            {
              name: 'publishing',
              type: 'ui',
              admin: {
                components: {
                  Field:
                    '@/payload/components/admin/PublishingPanel#GalleryPublishingPanel',
                },
              },
            },
          ],
        },
      ],
    },
    {
      name: 'facebookPostId',
      type: 'text',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { hidden: true, readOnly: true },
    },
    {
      name: 'facebookPublishedAt',
      type: 'date',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { hidden: true, readOnly: true },
    },
    {
      name: 'instagramPostId',
      type: 'text',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { hidden: true, readOnly: true },
    },
    {
      name: 'instagramPublishedAt',
      type: 'date',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { hidden: true, readOnly: true },
    },
  ],
  versions: { drafts: { autosave: true } },
};
