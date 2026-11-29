/** Module for testimonials (payload/collections/Testimonials.ts). */
import type { CollectionConfig } from 'payload';
import { publicReadAdminWrite } from '@/payload/access';
import { cmsCollectionCacheHooks } from '@/lib/cache/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '@/lib/preview/live-preview';
import { macroRichText } from '@/payload/fields/macroEditor';

/** Testimonials. */
export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    group: 'Testimonials',
    useAsTitle: 'authorName',
    defaultColumns: ['authorName', 'source', 'location', 'approved'],
    livePreview: {
      url: ({ req }) => livePreviewUrl({ data: {}, collectionSlug: 'testimonials', payload: req.payload }),
      breakpoints: livePreviewBreakpoints,
    },
  },
  access: publicReadAdminWrite,
  hooks: {
    ...cmsCollectionCacheHooks('testimonials'),
  },
  fields: [
    {
      name: 'authorName',
      type: 'text',
      required: true,
    },
    {
      name: 'location',
      type: 'text',
      required: true,
    },
    macroRichText({ name: 'quote', required: true }),
    {
      name: 'approved',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'source',
      type: 'relationship',
      relationTo: 'testimonial-sources',
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'keyId',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
  versions: { drafts: { autosave: true } },
};
