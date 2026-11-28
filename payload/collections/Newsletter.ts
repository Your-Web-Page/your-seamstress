import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { makeSlugHook, slugField } from '../fields/slug';
import { newsletterEditor } from './newsletter/editor';
import { stampThreadAuthor, stampPublishDate } from './newsletter/hooks';
import { coerceLexical } from '../../lib/lexical/text';
import { macroRichText } from '../fields/macroEditor';

export const Newsletter: CollectionConfig = {
  slug: 'newsletter',
  dbName: 'newsletter',
  labels: { singular: 'Issue', plural: 'Threads' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishDate', 'readTime'],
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
    afterRead: [({ doc }) => ({ ...doc, excerpt: coerceLexical(doc.excerpt) as typeof doc.excerpt })],
    beforeValidate: [makeSlugHook('title')],
    beforeChange: [stampPublishDate, stampThreadAuthor],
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
          'Stamped automatically after this issue is emailed. Stops accidental duplicate sends.',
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
        description: 'Optional image shown on Threads cards and its detail page.',
      },
    },
    macroRichText({ name: 'excerpt', required: true }),
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'newsletter-categories',
      required: true,
      admin: {
        description: 'Add or rename topics in the Thread Topics collection.',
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
