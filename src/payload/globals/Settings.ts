import type { GlobalConfig } from 'payload';
import { cmsGlobalCacheHooks } from '../../lib/cms-cache';
import { clearPreviewRouteCache, livePreviewBreakpoints, livePreviewUrl } from '../../lib/live-preview';
import { validateSectionSlug } from '../../lib/content-routes';
import { syncCollectionLabels } from '../../lib/collection-labels';
import { urlField } from '../fields/urlField';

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
        clearPreviewRouteCache();
        return doc;
      },
    ],
  },
  admin: { livePreview: { url: ({ req }) => livePreviewUrl({ data: {}, globalSlug: 'settings', payload: req.payload }), breakpoints: livePreviewBreakpoints } },
  versions: { drafts: { autosave: true } },
  fields: [
    {
      type: 'collapsible',
      label: 'Business details',
      admin: { initCollapsed: true },
      fields: [
        { name: 'brand', type: 'text', required: true },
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
          admin: { description: 'Small footer backlink for the website designer.' },
          fields: [
            { name: 'label', type: 'text' },
            { name: 'name', type: 'text' },
            urlField({ name: 'url' }),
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
          admin: { description: 'Keywords used in page metadata when a page has none of its own.' },
          fields: [{ name: 'keyword', type: 'text', required: true }],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Social links',
      admin: {
        initCollapsed: true,
        description: 'Profile links used by the footer, social metadata and contact cards.',
      },
      fields: [
        {
          name: 'social',
          type: 'group',
          label: 'Profiles',
          fields: [
            urlField({ name: 'facebook', label: 'Facebook URL' }),
            urlField({ name: 'instagram', label: 'Instagram URL' }),
            urlField({
              name: 'yelp',
              label: 'Yelp URL',
              description: 'Shown as the Yelp icon in the footer.',
            }),
            urlField({ name: 'linkedin', label: 'LinkedIn URL' }),
            urlField({ name: 'github', label: 'GitHub URL' }),
            urlField({ name: 'x', label: 'X URL' }),
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Section routes',
      admin: {
        initCollapsed: true,
        description:
          'Choose the public URL segment and labels for the Projects, Posts and Services sections. The public label appears in navigation and page headings; the singular and plural labels name the matching admin collection.',
      },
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
                  label: 'Public label',
                  required: true,
                },
                {
                  name: 'singularLabel',
                  type: 'text',
                  label: 'Singular label',
                  required: true,
                  defaultValue: 'Project',
                },
                {
                  name: 'pluralLabel',
                  type: 'text',
                  label: 'Plural label',
                  required: true,
                  defaultValue: 'Projects',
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
                  label: 'Public label',
                  required: true,
                },
                {
                  name: 'singularLabel',
                  type: 'text',
                  label: 'Singular label',
                  required: true,
                  defaultValue: 'Post',
                },
                {
                  name: 'pluralLabel',
                  type: 'text',
                  label: 'Plural label',
                  required: true,
                  defaultValue: 'Posts',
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
                  label: 'Public label',
                  required: true,
                },
                {
                  name: 'singularLabel',
                  type: 'text',
                  label: 'Singular label',
                  required: true,
                  defaultValue: 'Service',
                },
                {
                  name: 'pluralLabel',
                  type: 'text',
                  label: 'Plural label',
                  required: true,
                  defaultValue: 'Services',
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
