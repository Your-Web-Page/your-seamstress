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
import { requireEnv } from '@yourweb/core/lib/http/env';
import { getAllowedOrigins, getServerSideURL } from '@yourweb/core/lib/http/get-url';
import { syncCollectionLabels } from '@yourweb/core/lib/site/collection-labels';
import { migrateContentSections } from '@yourweb/core/lib/site/section-migrations';
import { migrateSocialGlobalSlug } from '@yourweb/core/lib/site/social-global-migration';
import { syncSectionFlags } from '@yourweb/core/lib/site/section-flags';
import { livePreviewBreakpoints, livePreviewUrl } from '@yourweb/core/lib/preview/live-preview';
import { seedEndpoints } from '@yourweb/core/payload/endpoints/seed';
import { createEmailAdapter } from '@yourweb/core/payload/plugins/email';
import { createFormBuilderPlugin } from '@yourweb/core/payload/plugins/formBuilder';
import { createMcpPlugin } from '@yourweb/core/payload/plugins/mcp';
import { seamstressSeedPack } from '@/content/seed';
import { createMediaStoragePlugin } from '@yourweb/core/payload/plugins/mediaStorage';
import { createSearchPlugin } from '@yourweb/core/payload/plugins/search';
import { createSeoPlugin } from '@yourweb/core/payload/plugins/seo';
import { seamstressContentGuide } from '@/content/mcp-guide';
import { macroEditor } from '@yourweb/core/payload/fields/macroEditor';
import { FaqCategories } from '@yourweb/core/payload/collections/FaqCategories';
import { Faqs } from '@yourweb/core/payload/collections/Faqs';
import { Macros } from '@yourweb/core/payload/collections/Macros';
import { FormUploads } from '@yourweb/core/payload/collections/FormUploads';
import { Media } from '@yourweb/core/payload/collections/Media';
import { Post } from '@yourweb/core/payload/collections/Posts';
import { PostCategories } from '@yourweb/core/payload/collections/PostCategories';
import { Pages } from '@yourweb/core/payload/collections/Pages';
import { Projects } from '@yourweb/core/payload/collections/Projects';
import { ProjectTypes } from '@yourweb/core/payload/collections/ProjectTypes';
import { Services } from '@yourweb/core/payload/collections/Services';
import { Subscribers } from '@yourweb/core/payload/collections/Subscribers';
import { TestimonialSources } from '@yourweb/core/payload/collections/TestimonialSources';
import { Testimonials } from '@yourweb/core/payload/collections/Testimonials';
import { Users } from '@yourweb/core/payload/collections/Users';
import { Footer } from '@yourweb/core/payload/globals/Footer';
import { Navigation } from '@yourweb/core/payload/globals/Navigation';
import { SECTION_PAGES } from '@yourweb/core/payload/globals/SectionPages';
import { Settings } from '@yourweb/core/payload/globals/Settings';
import { Social } from '@yourweb/core/payload/globals/Social';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const allowedOrigins = getAllowedOrigins();

export default createPayloadConfig(
  defineSite({
    brand: 'Your Seamstress',
    admin: {
      user: Users.slug,
      importMap: {
        baseDir: path.resolve(dirname),
        // The admin route group now lives under the shared (core) backend group.
        importMapFile: path.resolve(
          dirname,
          'app/(core)/(payload)/admin/importMap.js',
        ),
      },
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
    // Keep Payload's generated schema out of the repository; core owns the
    // canonical types at @yourweb/core/payload-types.
    typescript: { outputFile: path.resolve(dirname, '../node_modules/.cache/payload-types.ts') },
    secret: requireEnv('PAYLOAD_SECRET'),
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
      createMcpPlugin({
        contentGuide: seamstressContentGuide,
        serverName: 'yourseamstress.ca CMS',
      }),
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
    endpoints: seedEndpoints(seamstressSeedPack),
  }),
);
