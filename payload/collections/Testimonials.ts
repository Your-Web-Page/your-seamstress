import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { coerceLexical } from '../../lib/lexical/text';
import { macroRichText } from '../fields/macroEditor';

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    useAsTitle: 'authorName',
    defaultColumns: ['authorName', 'source', 'location', 'approved'],
    livePreview: {
      url: () => livePreviewUrl({ data: {}, collectionSlug: 'testimonials' }),
      breakpoints: livePreviewBreakpoints,
    },
    description:
      'Only client quotes with "approved" checked appear on the public website. Never add invented quotes.',
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    ...cmsCollectionCacheHooks('testimonials'),
    afterRead: [({ doc }) => ({ ...doc, quote: coerceLexical(doc.quote) as typeof doc.quote })],
  },
  fields: [
    {
      name: 'keyId',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    macroRichText({ name: 'quote', required: true }),
    {
      name: 'authorName',
      type: 'text',
      required: true,
    },
    {
      name: 'source',
      type: 'relationship',
      relationTo: 'testimonial-sources',
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Where the review was published. Add the source under Testimonial Sources first.',
      },
    },
    {
      name: 'roleAndCompany',
      type: 'text',
      required: false,
      admin: {
        description:
          'Legacy free-text source label. Use the Source relationship above for new and updated quotes.',
      },
    },
    {
      name: 'location',
      type: 'text',
      required: true,
    },
    {
      name: 'approved',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Must be checked with written client permission before displaying publicly.',
      },
    },
  ],
  versions: { drafts: { autosave: true } },
};
