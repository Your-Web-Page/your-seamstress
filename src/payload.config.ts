/**
 * Site backend definition.
 *
 * The assembly lives in `@yourweb/core`; this file supplies what is still
 * site-specific: schema, plugins, admin panel, adapters and startup hooks.
 */

import { mongooseAdapter } from '@payloadcms/db-mongodb';
import { redirectsPlugin } from '@payloadcms/plugin-redirects';
import { sharpTransformer } from '@payloadcms/transformer-sharp';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { createPayloadConfig, defineSite } from '@yourweb/core';
import { requireEnv } from '@/lib/http/env';
import { getAllowedOrigins, getServerSideURL } from '@/lib/http/get-url';
import { syncCollectionLabels } from '@/lib/site/collection-labels';
import { migrateContentSections } from '@/lib/site/section-migrations';
import { migrateSocialGlobalSlug } from '@/lib/site/social-global-migration';
import { syncSectionFlags } from '@/lib/site/section-flags';
import { livePreviewBreakpoints, livePreviewUrl } from '@/lib/preview/live-preview';
import { seedEndpoints } from '@/payload/endpoints/seed';
import { createEmailAdapter } from '@/payload/plugins/email';
import { createFormBuilderPlugin } from '@/payload/plugins/formBuilder';
import { createMcpPlugin } from '@/payload/plugins/mcp';
import { createMediaStoragePlugin } from '@/payload/plugins/mediaStorage';
import { createSearchPlugin } from '@/payload/plugins/search';
import { createSeoPlugin } from '@/payload/plugins/seo';
import { macroEditor } from '@/payload/fields/macroEditor';
import { FaqCategories } from '@/payload/collections/FaqCategories';
import { Faqs } from '@/payload/collections/Faqs';
import { Macros } from '@/payload/collections/Macros';
import { FormUploads } from '@/payload/collections/FormUploads';
import { Media } from '@/payload/collections/Media';
import { Post } from '@/payload/collections/Posts';
import { PostCategories } from '@/payload/collections/PostCategories';
import { Pages } from '@/payload/collections/Pages';
import { Projects } from '@/payload/collections/Projects';
import { ProjectTypes } from '@/payload/collections/ProjectTypes';
import { Services } from '@/payload/collections/Services';
import { Subscribers } from '@/payload/collections/Subscribers';
import { TestimonialSources } from '@/payload/collections/TestimonialSources';
import { Testimonials } from '@/payload/collections/Testimonials';
import { Users } from '@/payload/collections/Users';
import { Footer } from '@/payload/globals/Footer';
import { Navigation } from '@/payload/globals/Navigation';
import { SECTION_PAGES } from '@/payload/globals/SectionPages';
import { Settings } from '@/payload/globals/Settings';
import { Social } from '@/payload/globals/Social';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const allowedOrigins = getAllowedOrigins();

export default createPayloadConfig(
  defineSite({
    brand: 'Your Seamstress',
    admin: {
      user: Users.slug,
      importMap: { baseDir: path.resolve(dirname) },
      meta: {
        titleSuffix: '- Your Seamstress CMS',
        // Payload falls back to its own favicons unless `icons` is provided, so
        // point the admin tab at the site's icons.
        icons: {
          icon: [
            { url: '/icons/android-chrome-192x192.png', type: 'image/png', sizes: '192x192' },
            { url: '/icons/favicon.ico', type: 'image/x-icon' },
          ],
          apple: [{ url: '/icons/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
        },
      },
      timezones: {
        defaultTimezone: 'America/Halifax',
        supportedTimezones: [
          { label: 'Atlantic (Halifax)', value: 'America/Halifax' },
          { label: 'Newfoundland (St. John’s)', value: 'America/St_Johns' },
          { label: 'Eastern (Toronto)', value: 'America/Toronto' },
          { label: 'Central (Winnipeg)', value: 'America/Winnipeg' },
          { label: 'Mountain (Edmonton)', value: 'America/Edmonton' },
          { label: 'Pacific (Vancouver)', value: 'America/Vancouver' },
          { label: 'UTC', value: 'UTC' },
        ],
      },
      livePreview: {
        url: ({ data, collectionConfig, globalConfig, req }) =>
          livePreviewUrl({ data, collectionConfig, globalConfig, payload: req.payload }),
        breakpoints: livePreviewBreakpoints,
        openByDefault: true,
      },
      components: {
        graphics: {
          Logo: '@/payload/components/admin/BrandLogo#BrandLogo',
          Icon: '@/payload/components/admin/BrandIcon#BrandIcon',
        },
        beforeNavLinks: [
          '@/payload/components/admin/BrandNav#BrandNav',
          '@/payload/components/admin/ViewSiteLink#ViewSiteLink',
        ],
        afterNavLinks: [
          '@/payload/components/admin/ClearAdminBarCache#ClearAdminBarCache',
          '@/payload/components/admin/SectionsNavVisibility#SectionsNavVisibility',
        ],
      },
    },
    serverURL: getServerSideURL(),
    cors: allowedOrigins,
    csrf: allowedOrigins,
    email: await createEmailAdapter(),
    collections: [
      // Content
      Pages,
      Services,
      Projects,
      Post,
      Faqs,
      Testimonials,
      Macros,
      // Taxonomy
      ProjectTypes,
      PostCategories,
      TestimonialSources,
      FaqCategories,
      // Media
      Media,
      // Forms & Audience
      FormUploads,
      Subscribers,
      // System
      Users,
    ],
    jobs: {
      // Scheduled publishes need a long-running Node process (`next start`).
      autoRun: [{ cron: '* * * * *', queue: 'default', limit: 10 }],
    },
    globals: [Navigation, Footer, Settings, Social, ...SECTION_PAGES],
    editor: macroEditor(),
    secret: requireEnv('PAYLOAD_SECRET'),
    typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
    db: mongooseAdapter({ url: requireEnv('DATABASE_URI') }),
    upload: {
      transformers: [
        sharpTransformer({
          sharp,
          collections: {
            media: {
              focalPoint: true,
              variants: [
                { name: 'thumbnail', width: 300 },
                { name: 'square', width: 500, height: 500 },
                { name: 'small', width: 600 },
                { name: 'medium', width: 900 },
                { name: 'large', width: 1400 },
                { name: 'xlarge', width: 1920 },
                { name: 'og', width: 1200, height: 630, crop: 'center' },
              ],
            },
          },
        }),
      ],
    },
    plugins: [
      createMediaStoragePlugin(),
      redirectsPlugin({
        collections: ['pages', 'services', 'projects', 'posts'],
        overrides: { admin: { group: 'System' } },
      }),
      createSearchPlugin(),
      createSeoPlugin(),
      createFormBuilderPlugin(),
      createMcpPlugin(),
    ],
    onInit: async (payload) => {
      try {
        await migrateSocialGlobalSlug(payload);
      } catch (error) {
        console.error(
          '[social-migration] could not move the Social Integration global:',
          error instanceof Error ? error.message : error,
        );
      }

      await migrateContentSections(payload);

      const settings = await payload
        .findGlobal({ slug: 'settings', depth: 0, overrideAccess: true })
        .catch(() => null);
      syncCollectionLabels(settings);
      syncSectionFlags(settings);
    },
    endpoints: seedEndpoints,
  }),
);
