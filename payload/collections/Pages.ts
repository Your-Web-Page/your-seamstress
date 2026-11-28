import type { CollectionConfig, Field } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { withPageLinkToggles } from '../../lib/links';
import { slugField, makeSlugHook } from '../fields/slug';
import { linkField } from '../fields/link';
import { coerceRichTextFields } from '../../lib/lexical/text';
import { PAGE_RICH_TEXT_FIELDS } from '../../lib/lexical/fields';
import { macroEditor, macroRichText } from '../fields/macroEditor';
import { urlField } from '../fields/urlField';
import { MAP_LOCATION, mapLinkUrl } from '../../lib/map';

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
      url: ({ data }) => livePreviewUrl({ data, collectionSlug: 'pages' }),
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
    afterRead: [
      ({ doc }) =>
        withPageLinkToggles({
          ...doc,
          layout: coerceRichTextFields(doc.layout, PAGE_RICH_TEXT_FIELDS),
        }),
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
              { name: 'columns', type: 'select', defaultValue: 'one', options: ['one', 'two'] },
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
            { name: 'source', type: 'select', required: true, options: ['services', 'projects', { label: 'Threads', value: 'newsletter' }, 'faqs', 'testimonials', 'process', 'custom'] },
            { name: 'limit', type: 'number', defaultValue: 6 },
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
          slug: 'threads',
          interfaceName: 'ThreadsBlock',
          admin: { disableBlockName: true },
          labels: { singular: 'Threads listing', plural: 'Threads listings' },
          fields: [
            {
              name: 'showSubscribe',
              type: 'checkbox',
              label: 'Show subscribe form',
              defaultValue: true,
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
              defaultValue: true,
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
                defaultValue: MAP_LOCATION.latitude,
                admin: { step: 0.00000000000001 },
              },
              {
                name: 'longitude',
                type: 'number',
                min: -180,
                max: 180,
                defaultValue: MAP_LOCATION.longitude,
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
                defaultValue: 'Open in Google Maps',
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
                defaultValue: 'Open in Apple Maps',
              },
            ]),
            optionalSection('Map heading', [
              macroRichText({ name: 'eyebrow', defaultValue: 'Find us' }),
              macroRichText({ name: 'heading', defaultValue: 'Come by the shop' }),
            ]),
          ],
        },
        {
          slug: 'testimonials',
          interfaceName: 'TestimonialsBlock',
          admin: { disableBlockName: true },
          fields: [
            { name: 'limit', type: 'number', defaultValue: 12 },
            optionalSection('Optional heading', [
              macroRichText({ name: 'eyebrow', defaultValue: 'What clients say' }),
              macroRichText({ name: 'heading', defaultValue: 'In their words' }),
            ]),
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
        {
          slug: 'accessibility',
          interfaceName: 'AccessibilityBlock',
          admin: { disableBlockName: true },
          fields: [
            optionalSection('Commitment', [
              macroRichText({ name: 'commitmentLabel', defaultValue: 'Our commitment' }),
              macroRichText({ name: 'commitmentHeading' }),
              { name: 'commitment', type: 'richText', editor: macroEditor() },
            ]),
            optionalSection('Features', [
              macroRichText({ name: 'featuresLabel', defaultValue: 'What is in place' }),
              macroRichText({ name: 'featuresHeading' }),
              { name: 'features', type: 'array', admin: { initCollapsed: true }, fields: [macroRichText({ name: 'text', required: true })] },
            ]),
            optionalSection('Limitations', [
              macroRichText({ name: 'limitationsLabel', defaultValue: 'Known limitations' }),
              macroRichText({ name: 'limitationsHeading' }),
              { name: 'limitations', type: 'array', admin: { initCollapsed: true }, fields: [macroRichText({ name: 'text', required: true })] },
            ]),
            optionalSection('Feedback and review', [
              macroRichText({ name: 'feedbackLabel', defaultValue: 'Feedback' }),
              macroRichText({ name: 'feedbackHeading' }),
              macroRichText({ name: 'feedback' }),
              macroRichText({ name: 'reviewedLabel', defaultValue: 'Last reviewed' }),
              { name: 'reviewedDate', type: 'text' },
              macroRichText({ name: 'reviewedNote' }),
            ]),
          ],
        },
      ],
    },
  ],
  versions: { drafts: { autosave: true } },
};

