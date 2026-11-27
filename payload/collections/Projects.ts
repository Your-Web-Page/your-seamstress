import type { CollectionConfig } from 'payload';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { coerceLexical } from '../../lib/lexical/text';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { slugField, makeSlugHook } from '../fields/slug';

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'sortOrder'],
    livePreview: {
      url: ({ data }) => livePreviewUrl({ data, collectionSlug: 'projects' }),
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
    afterRead: [
      ({ doc }) => ({
        ...doc,
        summary: coerceLexical(doc.summary) as typeof doc.summary,
        challenge: coerceLexical(doc.challenge) as typeof doc.challenge,
        approach: coerceLexical(doc.approach) as typeof doc.approach,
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
        description: 'Optional image shown on project cards and its detail page.',
      },
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: ['Tailoring', 'Embroidery'],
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
      name: 'role',
      type: 'text',
      required: true,
    },
    {
      name: 'summary',
      type: 'richText',
      editor: lexicalEditor(),
      required: true,
    },
    {
      name: 'challenge',
      type: 'richText',
      editor: lexicalEditor(),
      required: true,
    },
    {
      name: 'approach',
      type: 'richText',
      editor: lexicalEditor(),
      required: true,
    },
    {
      name: 'outcomes',
      type: 'array',
      required: true,
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
        },
      ],
    },
  ],
  versions: { drafts: { autosave: true } },
};

