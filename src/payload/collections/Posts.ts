import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { makeSlugHook, slugField } from '../fields/slug';
import { postsEditor } from './posts/editor';
import { stampPostAuthor, stampPublishDate } from './posts/hooks';
import { macroRichText } from '../fields/macroEditor';
import { collectionLabels } from '../../lib/collection-labels';

export const Post: CollectionConfig = {
  slug: 'posts',
  labels: collectionLabels('posts'),
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishDate', 'readTime'],
    livePreview: {
      url: ({ data, req }) => livePreviewUrl({ data, collectionSlug: 'posts', payload: req.payload }),
      breakpoints: livePreviewBreakpoints,
    },
  },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    ...cmsCollectionCacheHooks('posts'),
    beforeValidate: [makeSlugHook('title')],
    beforeChange: [stampPublishDate, stampPostAuthor],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            slugField('title'),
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
                description: 'Optional image shown on Post cards and its detail page.',
              },
            },
            macroRichText({ name: 'excerpt', required: true }),
            {
              name: 'category',
              type: 'relationship',
              relationTo: 'post-categories',
              required: true,
              admin: {
                allowCreate: true,
                allowEdit: true,
                description:
                  'Add, rename or edit categories here. Renaming a category updates every post filed under it.',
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
            {
              name: 'publishDate',
              type: 'text',
              required: true,
            },
            {
              name: 'isoDate',
              type: 'text',
              required: true,
            },
            {
              name: 'readTime',
              type: 'number',
              required: true,
              min: 1,
            },
            {
              name: 'content',
              type: 'richText',
              required: true,
              editor: postsEditor(),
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
                  Field: '@/payload/components/admin/PublishingPanel#PublishingPanel',
                },
              },
            },
          ],
        },
      ],
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        position: 'sidebar',
        description: 'Defaults to the signed-in user who creates this article.',
      },
    },
    {
      name: 'lastSentAt',
      type: 'date',
      label: 'Last sent for email',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { hidden: true, readOnly: true },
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
  versions: {
    drafts: {
      autosave: true,
      schedulePublish: { timeFormat: 'h:mm aa', timeIntervals: 15 },
    },
  },
};
