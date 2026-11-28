import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { coerceLexical, coerceRichTextFields } from '../../lib/lexical/text';
import { TEXT_ROW_FIELDS } from '../../lib/lexical/fields';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { slugField, makeSlugHook } from '../fields/slug';
import { macroEditor, macroRichText } from '../fields/macroEditor';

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
        role: coerceLexical(doc.role) as typeof doc.role,
        outcomes: coerceRichTextFields(doc.outcomes, TEXT_ROW_FIELDS),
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
