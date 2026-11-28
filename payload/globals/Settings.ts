import type { GlobalConfig } from 'payload';
import { cmsGlobalCacheHooks } from '../../lib/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { SUBSCRIBER_EMAIL_TOKEN_HELP } from '../../lib/newsletter/template';
import { urlField } from '../fields/urlField';

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Settings',
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  hooks: cmsGlobalCacheHooks('settings'),
  admin: { livePreview: { url: () => livePreviewUrl({ data: {}, globalSlug: 'settings' }), breakpoints: livePreviewBreakpoints } },
  versions: { drafts: { autosave: true } },
  fields: [
    { name: 'brand', type: 'text', required: true },
    { name: 'domain', type: 'text', required: true },
    { name: 'priceRange', type: 'text' },
    {
      name: 'location',
      type: 'group',
      fields: [
        { name: 'streetNumber', type: 'text' },
        { name: 'streetAddress', type: 'text' },
        { name: 'city', type: 'text', required: true },
        { name: 'province', type: 'text', required: true },
        { name: 'provinceCode', type: 'text', required: true },
        { name: 'country', type: 'text', required: true },
        { name: 'countryCode', type: 'text', required: true },
        { name: 'postalCode', type: 'text' },
        { name: 'summary', type: 'textarea', required: true },
      ],
    },
    {
      name: 'legal',
      type: 'group',
      fields: [
        { name: 'entity', type: 'text', required: true },
        { name: 'tradeNameStatement', type: 'textarea', required: true },
        { name: 'copyrightHolder', type: 'text', required: true },
      ],
    },
    {
      name: 'credit',
      type: 'group',
      label: 'Website credit',
      admin: { description: 'Small footer backlink for the website designer.' },
      fields: [
        { name: 'label', type: 'text' },
        { name: 'name', type: 'text' },
        urlField({ name: 'url' }),
      ],
    },
    { name: 'areaServed', type: 'array', fields: [{ name: 'label', type: 'text', required: true }] },
    {
      name: 'social',
      type: 'group',
      fields: [
        urlField({ name: 'facebook', label: 'Facebook URL' }),
        urlField({ name: 'instagram', label: 'Instagram URL' }),
        urlField({
          name: 'yelp',
          label: 'Yelp URL',
          description: 'Shown as the Yelp icon in the footer and the review band on the home page.',
        }),
        urlField({ name: 'linkedin', label: 'LinkedIn URL' }),
        urlField({ name: 'github', label: 'GitHub URL' }),
        urlField({ name: 'x', label: 'X URL' }),
      ],
    },
    {
      name: 'subscriberEmail',
      type: 'group',
      label: 'Subscriber email',
      admin: {
        description:
          'The complete HTML document for the Threads issue email sent to subscribers. It is populated by the site seed.',
      },
      fields: [
        {
          name: 'html',
          type: 'code',
          label: 'Email HTML',
          required: true,
          admin: {
            language: 'html',
            description: `The full email design lives in this document. Available Thread tokens: ${SUBSCRIBER_EMAIL_TOKEN_HELP}. Macro tokens use {{macros-key}}, for example {{macros-phone}} or {{macros-email}}; they only expand in emails.`,
          },
        },
      ],
    },
    {
      name: 'seedTool',
      type: 'ui',
      admin: {
        components: {
          Field: './components/payload/SeedBanner#SeedBanner',
        },
      },
    },
  ],
};
