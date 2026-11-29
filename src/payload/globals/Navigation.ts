/** Module for navigation (payload/globals/Navigation.ts). */
import type { GlobalConfig } from 'payload';
import { cmsGlobalCacheHooks } from '@/lib/cache/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '@/lib/preview/live-preview';
import { linkField } from '@/payload/fields/link';

/** Navigation. */
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Navigation',
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  hooks: cmsGlobalCacheHooks('navigation'),
  admin: {
    group: 'Site',
    livePreview: { url: ({ req }) => livePreviewUrl({ data: {}, globalSlug: 'navigation', payload: req.payload }), breakpoints: livePreviewBreakpoints },
  },
  versions: { drafts: { autosave: true } },
  fields: [
    {
      name: 'items',
      type: 'array',
      fields: [
        linkField({ name: 'link', label: 'Link' }),
        {
          name: 'children',
          type: 'array',
          label: 'Dropdown items',
          labels: { singular: 'Dropdown item', plural: 'Dropdown items' },
          fields: [linkField({ name: 'link', label: 'Link' })],
        },
        {
          name: 'dropdownEyebrow',
          type: 'text',
          label: 'Dropdown eyebrow',
        },
        { name: 'dropdownHeading', type: 'textarea', label: 'Dropdown heading' },
        { name: 'dropdownCtaLabel', type: 'text', label: 'Dropdown view-all label' },
      ],
    },
    linkField({
      name: 'ctaLink',
      label: 'Header button',
      optional: true,
    }),
  ],
};
