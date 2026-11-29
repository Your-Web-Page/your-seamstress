import type { CollectionConfig, Field } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { slugField, makeSlugHook } from '../fields/slug';
import { linkField } from '../fields/link';
import { macroEditor, macroRichText } from '../fields/macroEditor';
import { urlField } from '../fields/urlField';
import { mapLinkUrl } from '../../lib/map';

/** Fold secondary fields away so a page block opens with only its main controls. */
const optionalSection = (label: string, fields: Field[]): Field => ({
  type: 'collapsible',
  label,
  fields,
  admin: { initCollapsed: true },
});

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) => livePreviewUrl({ data, collectionSlug: 'pages', payload: req.payload }),
      breakpoints: livePreviewBreakpoints,
      openByDefault: false,
    },
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    ...cmsCollectionCacheHooks('pages'),
    beforeOperation: [
      async ({ operation, req }) => {
        // Payload v4 + MongoDB driver 7 can send the first transaction command
        // more than once when field validation runs concurrently, which makes
        // macro relationships fail with a false validation error. One
        // unpaginated read establishes the transaction before validation.
        if (operation !== 'create' || !req.transactionID) return;
        await req.payload.find({
          collection: 'pages',
          limit: 1,
          pagination: false,
          depth: 0,
          overrideAccess: true,
          req,
        });
      },
    ],
    beforeValidate: [makeSlugHook('title', true)],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title', {}, true),
    {
      name: 'layout',
      type: 'blocks',
      required: true,
      admin: { initCollapsed: true },
      blocks: [
        {
          slug: 'hero',
          interfaceName: 'HeroBlock',
          admin: { disableBlockName: true },
          fields: [
            macroRichText({ name: 'title', required: true }),
            optionalSection('Optional hero content', [
              macroRichText({ name: 'eyebrow' }),
              macroRichText({ name: 'highlight' }),
              macroRichText({ name: 'lead' }),
              {
                name: 'facts',
                type: 'array',
                admin: { initCollapsed: true },
                fields: [macroRichText({ name: 'text', required: true })],
              },
            ]),
            linkField({ name: 'primaryLink', label: 'Primary link', optional: true }),
            linkField({ name: 'secondaryLink', label: 'Secondary link', optional: true }),
          ],
        },
        {
          slug: 'content',
          interfaceName: 'ContentBlock',
          admin: { disableBlockName: true },
          fields: [
            {
              name: 'content',
              type: 'richText',
              editor: macroEditor(),
            },
            optionalSection('Optional heading', [
              macroRichText({ name: 'eyebrow' }),
              macroRichText({ name: 'heading' }),
              { name: 'columns', type: 'select', options: ['one', 'two'] },
            ]),
          ],
        },
        {
          slug: 'cta',
          interfaceName: 'CtaBlock',
          admin: { disableBlockName: true },
          fields: [
            macroRichText({ name: 'title', required: true }),
            optionalSection('Optional copy', [
              macroRichText({ name: 'eyebrow' }),
              macroRichText({ name: 'text' }),
            ]),
            linkField({ name: 'primaryLink', label: 'Primary link', optional: true }),
            linkField({ name: 'secondaryLink', label: 'Secondary link', optional: true }),
          ],
        },
        {
          slug: 'cardGrid',
          interfaceName: 'CardGridBlock',
          admin: { disableBlockName: true },
          fields: [
            { name: 'source', type: 'select', required: true, options: ['services', 'projects', { label: 'Posts', value: 'posts' }, 'faqs', 'testimonials', 'process', 'custom'] },
            { name: 'limit', type: 'number' },
            {
              name: 'selectedServices',
              type: 'relationship',
              relationTo: 'services',
              hasMany: true,
              label: 'Services to display',
              admin: {
                condition: (_, siblingData) => siblingData?.source === 'services',
                description:
                  'Pick the services to show, in order. Leave empty to show the first services up to the limit.',
              },
            },
            {
              name: 'selectedProjects',
              type: 'relationship',
              relationTo: 'projects',
              hasMany: true,
              label: 'Gallery pieces to display',
              admin: {
                condition: (_, siblingData) => siblingData?.source === 'projects',
                description:
                  'Pick the gallery pieces to show, in order. Leave empty to show the first pieces up to the limit.',
              },
            },
            {
              name: 'selectedPosts',
              type: 'relationship',
              relationTo: 'posts',
              hasMany: true,
              label: 'Posts to display',
              admin: {
                condition: (_, siblingData) => siblingData?.source === 'posts',
                description:
                  'Pick the posts to show, in order. Leave empty to show the newest posts up to the limit.',
              },
            },
            {
              name: 'selectedFaqs',
              type: 'relationship',
              relationTo: 'faqs',
              hasMany: true,
              label: 'FAQs to display',
              admin: {
                condition: (_, siblingData) => siblingData?.source === 'faqs',
                description:
                  'Pick the questions to show, in order. Leave empty to show every published FAQ.',
              },
            },
            {
              name: 'selectedTestimonials',
              type: 'relationship',
              relationTo: 'testimonials',
              hasMany: true,
              label: 'Testimonials to display',
              admin: {
                condition: (_, siblingData) => siblingData?.source === 'testimonials',
                description:
                  'Pick the quotes to show, in order. Only approved testimonials render. Leave empty to show the newest approved quotes up to the limit.',
              },
            },
            optionalSection('Optional heading', [
              macroRichText({ name: 'eyebrow' }),
              macroRichText({ name: 'heading' }),
              macroRichText({ name: 'notice' }),
            ]),
            {
              name: 'cards',
              type: 'array',
              admin: {
                condition: (_, siblingData) => siblingData?.source === 'custom',
                initCollapsed: true,
              },
              fields: [
                macroRichText({ name: 'title', required: true }),
                optionalSection('Optional card details', [
                  macroRichText({ name: 'eyebrow' }),
                  macroRichText({ name: 'description' }),
                  linkField({
                    name: 'link',
                    label: 'Link',
                    withLabel: false,
                    optional: true,
                    description:
                      'Optional whole-card link. A Macro link in the card title or description is shown instead.',
                  }),
                  { name: 'number', type: 'text' },
                ]),
              ],
            },
          ],
        },
        {
          slug: 'posts',
          interfaceName: 'PostsBlock',
          admin: { disableBlockName: true },
          labels: { singular: 'Posts listing', plural: 'Posts listings' },
          fields: [
            {
              name: 'showSubscribe',
              type: 'checkbox',
              label: 'Show subscribe form',
            },
          ],
        },
        {
          slug: 'sitemap',
          interfaceName: 'SitemapBlock',
          admin: { disableBlockName: true },
          labels: { singular: 'Sitemap', plural: 'Sitemaps' },
          fields: [
            optionalSection('Optional heading', [
              macroRichText({ name: 'eyebrow' }),
              macroRichText({ name: 'heading' }),
              macroRichText({ name: 'notice' }),
            ]),
            {
              name: 'showXmlLink',
              type: 'checkbox',
              label: 'Show XML sitemap link',
            },
          ],
        },
        {
          slug: 'map',
          interfaceName: 'MapBlock',
          admin: { disableBlockName: true },
          labels: { singular: 'Map', plural: 'Maps' },
          fields: [
            macroRichText({
              name: 'address',
              admin: {
                description:
                  'The address shown beside the map. Insert the address macro so it stays in sync with the rest of the site.',
              },
            }),
            optionalSection('Map pin', [
              {
                name: 'latitude',
                type: 'number',
                min: -90,
                max: 90,
                admin: { step: 0.00000000000001 },
              },
              {
                name: 'longitude',
                type: 'number',
                min: -180,
                max: 180,
                admin: { step: 0.00000000000001 },
              },
            ]),
            optionalSection('Map links', [
              urlField({
                name: 'googleMapsUrl',
                label: 'Google Maps URL',
                description: 'Full Google Maps link for the button beside the map. Leave blank to hide it.',
                validate: (value: unknown) => {
                  const url = typeof value === 'string' ? value.trim() : '';
                  return !url || mapLinkUrl(url) ? true : 'Enter a full http:// or https:// URL.';
                },
              }),
              {
                name: 'googleMapsLabel',
                type: 'text',
                label: 'Google Maps button label',
              },
              urlField({
                name: 'appleMapsUrl',
                label: 'Apple Maps URL',
                description: 'Full Apple Maps link for the button beside the map. Leave blank to hide it.',
                validate: (value: unknown) => {
                  const url = typeof value === 'string' ? value.trim() : '';
                  return !url || mapLinkUrl(url) ? true : 'Enter a full http:// or https:// URL.';
                },
              }),
              {
                name: 'appleMapsLabel',
                type: 'text',
                label: 'Apple Maps button label',
              },
            ]),
            optionalSection('Map heading', [
              macroRichText({ name: 'eyebrow' }),
              macroRichText({ name: 'heading' }),
            ]),
          ],
        },
        {
          slug: 'parking',
          interfaceName: 'ParkingBlock',
          admin: { disableBlockName: true },
          labels: { singular: 'Parking', plural: 'Parking areas' },
          fields: [
            optionalSection('Parking content', [
              macroRichText({ name: 'eyebrow' }),
              macroRichText({ name: 'heading' }),
              {
                name: 'intro',
                type: 'textarea',
                label: 'Intro',
                admin: { description: 'A short note shown under the heading.' },
              },
            ]),
            {
              name: 'locations',
              type: 'array',
              label: 'Parking locations',
              labels: { singular: 'Parking location', plural: 'Parking locations' },
              admin: {
                initCollapsed: true,
                description:
                  'Add one row per parking area. Each row is numbered in the list and linked to Google and Apple Maps. The map is fixed in place and does not pan or zoom.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'name',
                      type: 'text',
                      label: 'Name',
                      required: true,
                      admin: {
                        width: '50%',
                        description: 'For example, “Rear lot” or “Street parking on Kent Street”.',
                      },
                    },
                    {
                      name: 'note',
                      type: 'textarea',
                      label: 'Directions or note',
                      admin: {
                        width: '50%',
                        description: 'Shown in the list beside the static map.',
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'latitude',
                      type: 'number',
                      label: 'Latitude',
                      required: true,
                      min: -90,
                      max: 90,
                      admin: {
                        step: 0.00000000000001,
                        width: '50%',
                        description:
                          'Decimal degrees. Right-click the parking spot in Google Maps to copy the coordinates.',
                      },
                    },
                    {
                      name: 'longitude',
                      type: 'number',
                      label: 'Longitude',
                      required: true,
                      min: -180,
                      max: 180,
                      admin: { step: 0.00000000000001, width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          slug: 'testimonials',
          interfaceName: 'TestimonialsBlock',
          admin: { disableBlockName: true },
          fields: [
            { name: 'limit', type: 'number' },
            optionalSection('Optional heading', [
              macroRichText({ name: 'eyebrow' }),
              macroRichText({ name: 'heading' }),
            ]),
          ],
        },
        {
          slug: 'reviewInvite',
          interfaceName: 'ReviewInviteBlock',
          admin: { disableBlockName: true },
          labels: { singular: 'Review invitation', plural: 'Review invitations' },
          fields: [
            macroRichText({ name: 'eyebrow' }),
            macroRichText({ name: 'heading', required: true }),
            macroRichText({ name: 'description', required: true }),
            { name: 'buttonLabel', type: 'text', required: true, defaultValue: 'Leave a review' },
            { name: 'note', type: 'text' },
            {
              name: 'links',
              type: 'array',
              label: 'Review links',
              labels: { singular: 'Review link', plural: 'Review links' },
              required: true,
              admin: {
                initCollapsed: true,
                description: 'Each link appears as an item in the review dropdown, in this order.',
              },
              fields: [linkField({ name: 'link', label: 'Review link' })],
            },
            linkField({
              name: 'secondaryLink',
              label: 'Optional secondary link',
              optional: true,
              description:
                'Choose a page or entry, or add a custom URL. Leave unchecked to hide the second button.',
            }),
          ],
        },
        {
          slug: 'form',
          interfaceName: 'FormBlock',
          admin: { disableBlockName: true },
          fields: [
            { name: 'form', type: 'relationship', relationTo: 'forms', required: true },
            optionalSection('Optional form copy', [
              macroRichText({ name: 'eyebrow' }),
              macroRichText({ name: 'heading' }),
              { name: 'description', type: 'richText', editor: macroEditor() },
            ]),
          ],
        },
      ],
    },
  ],
  versions: { drafts: { autosave: true } },
};

