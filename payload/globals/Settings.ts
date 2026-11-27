import type { GlobalConfig } from 'payload';
import { COMPANY } from '../../data/company';
import { normalizeGaMeasurementId } from '../../lib/analytics';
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
      admin: { description: 'Address shown beside the OpenStreetMap map on the contact page.' },
      fields: [
        {
          name: 'address',
          type: 'text',
          admin: {
            description:
              'Paste the shop address shown beside the OpenStreetMap map, e.g. 44 Beach Grove Road Unit 3, Charlottetown, PE C1E 1Y5.',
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
        { name: 'name', type: 'text', defaultValue: 'Your Web Page' },
        { name: 'url', type: 'text', defaultValue: 'https://yourwebpage.ca' },
      ],
    },
    { name: 'areaServed', type: 'array', fields: [{ name: 'label', type: 'text', required: true }] },
    {
      name: 'social',
      type: 'group',
      fields: [
        { name: 'facebook', type: 'text' },
        { name: 'instagram', type: 'text' },
        {
          name: 'yelp',
          type: 'text',
          defaultValue: COMPANY.social.yelp,
          admin: { description: 'Shown as the Yelp icon in the footer and the review band on the home page.' },
        },
        { name: 'linkedin', type: 'text' },
        { name: 'github', type: 'text' },
        { name: 'x', type: 'text' },
      ],
    },
    {
      name: 'analytics',
      type: 'group',
      label: 'Analytics',
      admin: {
        description: 'Optional analytics settings. Leave the measurement ID blank to disable Google Analytics and the consent banner.',
      },
      fields: [
        {
          name: 'googleAnalyticsId',
          type: 'text',
          label: 'Google Analytics measurement ID',
          admin: {
            description:
              'GA4 measurement ID, for example G-XXXXXXXXXX. Analytics only loads after a visitor accepts the consent banner.',
          },
          validate: (value: unknown) =>
            !value || normalizeGaMeasurementId(value)
              ? true
              : 'Enter a GA4 measurement ID like G-XXXXXXXXXX.',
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
