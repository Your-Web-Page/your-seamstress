/** Module for settings (payload/globals/Settings.ts). */
import type { GlobalConfig } from 'payload';
import { cmsGlobalCacheHooks } from '@/lib/cache/cms-cache';
import { clearPreviewRouteCache, livePreviewBreakpoints, livePreviewUrl } from '@/lib/preview/live-preview';
import { validateSectionSlug } from '@/lib/routing/content-routes';
import { syncCollectionLabels } from '@/lib/site/collection-labels';
import { syncSectionFlags } from '@/lib/site/section-flags';
import { urlField } from '@/payload/fields/urlField';

/** SectionKey type. */
type SectionKey = 'projects' | 'posts' | 'services';

const settingsCacheHooks = cmsGlobalCacheHooks('settings');

/** Validate one section against the static routes and the other Settings routes. */
function routeSlugValidator(section: SectionKey, allowed: string[]) {
  return (value: unknown, options: any): true | string => {
    const configured = options?.data?.contentRoutes;
    const current = configured?.[section]?.slug;
    const allowedSlugs = typeof current === 'string' && current.trim()
      ? [...allowed, current]
      : allowed;
    return validateSectionSlug(value, allowedSlugs, configured);
  };
}

/** Settings. */
export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Settings',
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  hooks: {
    ...settingsCacheHooks,
    afterChange: [
      ...(settingsCacheHooks.afterChange ?? []),
      ({ doc }) => {
        syncCollectionLabels(doc);
        syncSectionFlags(doc);
        clearPreviewRouteCache();
        return doc;
      },
    ],
  },
  admin: {
    group: 'Site',
    livePreview: { url: ({ req }) => livePreviewUrl({ data: {}, globalSlug: 'settings', payload: req.payload }), breakpoints: livePreviewBreakpoints },
  },
  versions: { drafts: { autosave: true } },
  fields: [
    {
      type: 'collapsible',
      label: 'Business details',
      admin: { initCollapsed: true },
      fields: [
        { name: 'brand', type: 'text', required: true },
        {
          name: 'seoName',
          type: 'text',
          admin: {
            description:
              'Business name used in meta titles, social cards and structured data. Leave empty to use the brand above.',
          },
        },
        { name: 'domain', type: 'text', required: true },
        { name: 'priceRange', type: 'text' },
      ],
    },
    {
      type: 'collapsible',
      label: 'Location',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'location',
          type: 'group',
          label: 'Address',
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
      ],
    },
    {
      type: 'collapsible',
      label: 'Social links',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'social',
          type: 'group',
          label: 'Profiles',
          fields: [
            urlField({ name: 'facebook', label: 'Facebook URL' }),
            urlField({ name: 'instagram', label: 'Instagram URL' }),
            urlField({
              name: 'googleBusiness',
              label: 'Google Business Profile URL',
            }),
            urlField({ name: 'yelp', label: 'Yelp URL' }),
            urlField({ name: 'linkedin', label: 'LinkedIn URL' }),
            urlField({ name: 'github', label: 'GitHub URL' }),
            urlField({ name: 'x', label: 'X URL' }),
          ],
        },
      ],
    },
    {
      name: 'postsEnabled',
      type: 'checkbox',
      label: 'Show the Posts section',
      defaultValue: true,
      admin: {
        description:
          'Turn off to remove Posts from the admin menu, the site, navigation, search, feeds and sitemaps. The posts themselves are kept, so turning it back on restores everything.',
      },
    },
    {
      type: 'collapsible',
      label: 'Section routes',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'contentRoutes',
          type: 'group',
          label: 'Routes',
          fields: [
            {
              name: 'projects',
              type: 'group',
              label: 'Projects section',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  label: 'Public label (alias)',
                  required: true,
                },
                {
                  name: 'singularLabel',
                  type: 'text',
                  label: 'Singular label',
                  required: true,
                },
                {
                  name: 'pluralLabel',
                  type: 'text',
                  label: 'Plural label',
                  required: true,
                },
                {
                  name: 'slug',
                  type: 'text',
                  label: 'URL segment',
                  required: true,
                  validate: routeSlugValidator('projects', ['projects']),
                },
              ],
            },
            {
              name: 'posts',
              type: 'group',
              label: 'Posts section',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  label: 'Public label (alias)',
                  required: true,
                },
                {
                  name: 'singularLabel',
                  type: 'text',
                  label: 'Singular label',
                  required: true,
                },
                {
                  name: 'pluralLabel',
                  type: 'text',
                  label: 'Plural label',
                  required: true,
                },
                {
                  name: 'slug',
                  type: 'text',
                  label: 'URL segment',
                  required: true,
                  validate: routeSlugValidator('posts', ['posts']),
                },
              ],
            },
            {
              name: 'services',
              type: 'group',
              label: 'Services section',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  label: 'Public label (alias)',
                  required: true,
                },
                {
                  name: 'singularLabel',
                  type: 'text',
                  label: 'Singular label',
                  required: true,
                },
                {
                  name: 'pluralLabel',
                  type: 'text',
                  label: 'Plural label',
                  required: true,
                },
                {
                  name: 'slug',
                  type: 'text',
                  label: 'URL segment',
                  required: true,
                  validate: routeSlugValidator('services', ['services']),
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Site coverage',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'areaServed',
          type: 'array',
          label: 'Areas served',
          fields: [{ name: 'label', type: 'text', required: true }],
        },
        {
          name: 'keywords',
          type: 'array',
          label: 'Site keywords',
          fields: [{ name: 'keyword', type: 'text', required: true }],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Legal and credit',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'legal',
          type: 'group',
          label: 'Legal',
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
          fields: [
            { name: 'label', type: 'text' },
            { name: 'name', type: 'text' },
            urlField({ name: 'url' }),
          ],
        },
      ],
    },
    {
      name: 'seedTool',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/payload/SeedBanner#SeedBanner',
        },
      },
    },
  ],
};
