/**
 * Payload CMS collection configuration for block-based marketing and content pages.
 */

import type { CollectionConfig } from 'payload';
import { publicReadAdminWrite } from '@your-web-page/yourweb-core/payload/access';
import { cmsCollectionCacheHooks } from '@your-web-page/yourweb-core/cache';
import { livePreviewBreakpoints, livePreviewUrl } from '@your-web-page/yourweb-core/lib/preview/live-preview';
import { slugField, makeSlugHook } from '@your-web-page/yourweb-core/payload/fields/slug';
import { macroTextField } from '@your-web-page/yourweb-core/payload/fields/macroField';
import { pageLayoutField } from '@/payload/fields/pageLayout';

/** Collection of block-based pages with draft, live-preview, and cache-invalidation support. */
export const Pages: CollectionConfig = {
  slug: 'pages',
  custom: { cmsCacheHooks: true },
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) => livePreviewUrl({ data, collectionSlug: 'pages', payload: req.payload }),
      breakpoints: livePreviewBreakpoints,
      openByDefault: false,
    },
  },
  access: publicReadAdminWrite,
  hooks: {
    ...cmsCollectionCacheHooks('pages'),
    beforeValidate: [makeSlugHook('title', false)],
  },
  fields: [
    macroTextField({ name: 'title', required: true }),
    slugField('title'),
    pageLayoutField,
  ],
  versions: { drafts: { autosave: true } },
};

