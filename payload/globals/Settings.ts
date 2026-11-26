import type { GlobalConfig } from 'payload';
import { cmsGlobalCacheHooks } from '../../lib/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Settings',
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  hooks: cmsGlobalCacheHooks('settings'),
  admin: { livePreview: { url: () => livePreviewUrl({ data: {}, globalSlug: 'settings' }), breakpoints: livePreviewBreakpoints } },
  versions: { drafts: { autosave: true } },
  fields: [
    { name: 'brand', type: 'text', required: true },
    { name: 'shortMark', type: 'text', required: true },
    { name: 'domain', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', required: true },
    { name: 'phoneHref', type: 'text', required: true },
    { name: 'schemaTelephone', type: 'text', required: true },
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
      name: 'map',
      type: 'group',
      label: 'Map',
      admin: { description: 'Address used for the Google Map on the contact page.' },
      fields: [
        {
          name: 'address',
          type: 'text',
          admin: {
            description:
              'Paste a street address or place name, e.g. 44 Beach Grove Road Unit 3, Charlottetown, PE C1E 1Y5. Google Maps builds the embed from this text.',
          },
        },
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
        { name: 'label', type: 'text', defaultValue: 'Made by' },
        { name: 'name', type: 'text', defaultValue: 'Your Seamstress' },
        { name: 'url', type: 'text', defaultValue: 'https://yourseamstress.ca' },
      ],
    },
    { name: 'areaServed', type: 'array', fields: [{ name: 'label', type: 'text', required: true }] },
    {
      name: 'social',
      type: 'group',
      fields: [
        { name: 'facebook', type: 'text' },
        { name: 'instagram', type: 'text' },
        { name: 'linkedin', type: 'text' },
        { name: 'github', type: 'text' },
        { name: 'x', type: 'text' },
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
