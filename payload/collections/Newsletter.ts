import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { makeSlugHook, slugField } from '../fields/slug';
import { newsletterEditor } from './newsletter/editor';
import { stampNewsletterAuthor, stampPublishDate } from './newsletter/hooks';

export const Newsletter: CollectionConfig = {
  slug: 'newsletter',
  dbName: 'newsletter',
  labels: { singular: 'Newsletter', plural: 'Newsletters' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishDate', 'readTime', 'sortOrder'],
    livePreview: {
      url: ({ data }) => livePreviewUrl({ data, collectionSlug: 'newsletter' }),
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
    ...cmsCollectionCacheHooks('newsletter'),
    beforeValidate: [makeSlugHook('title')],
    beforeChange: [stampPublishDate, stampNewsletterAuthor],
  },
  fields: [
    {
      name: 'sendNewsletter',
      type: 'ui',
      admin: {
        components: {
          Field: '@/payload/components/admin/SendNewsletter#SendNewsletter',
        },
      },
    },
    slugField('title'),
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
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description:
          'Optional tie-breaker for issues published on the same day. The archive is ordered by publication date, newest first.',
      },
    },
    {
      name: 'lastSentAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        // Show the full timestamp, not just the calendar day.
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'MMM d, yyyy, h:mm a',
        },
        description:
          'Stamped automatically after this newsletter is emailed. Stops accidental duplicate sends.',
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
        description: 'Optional image shown on newsletter cards and its detail page.',
      },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'newsletter-categories',
      required: true,
      admin: {
        description: 'Add or rename categories in the Newsletter Categories collection.',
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
      editor: newsletterEditor(),
    },
  ],
  versions: {
    drafts: {
      autosave: true,
      schedulePublish: { timeFormat: 'h:mm aa', timeIntervals: 15 },
    },
  },
};
