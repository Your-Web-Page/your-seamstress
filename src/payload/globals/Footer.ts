import type { GlobalConfig } from 'payload';
import { cmsGlobalCacheHooks } from '../../lib/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { linkField } from '../fields/link';

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  hooks: cmsGlobalCacheHooks('footer'),
  admin: { livePreview: { url: ({ req }) => livePreviewUrl({ data: {}, globalSlug: 'footer', payload: req.payload }), breakpoints: livePreviewBreakpoints } },
  versions: { drafts: { autosave: true } },
  fields: [
    { name: 'tagline', type: 'textarea', required: true },
    {
      name: 'columns',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        {
          name: 'items',
          type: 'array',
          fields: [linkField({ name: 'link', label: 'Link' })],
        },
      ],
    },
    {
      name: 'bottomLinks',
      type: 'array',
      label: 'Bottom links',
      admin: {
        description:
          'Small links shown below the footer columns, for example Accessibility and Sitemap.',
      },
      fields: [linkField({ name: 'link', label: 'Link' })],
    },
  ],
};
