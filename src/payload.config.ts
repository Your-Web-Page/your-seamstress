/**
 * Site backend definition.
 *
 * The assembly lives in `@yourweb/core`; this file supplies only what is
 * genuinely site-specific: its admin panel, database adapter, content pack and
 * MCP copy. Core supplies the schema, plugins, uploads, jobs and migrations.
 */

import { mongooseAdapter } from '@payloadcms/db-mongodb';
import path from 'path';
import { fileURLToPath } from 'url';
import { createPayloadConfig, defineSite } from '@yourweb/core';
import { requireEnv } from '@yourweb/core/lib/http/env';
import { livePreviewBreakpoints, livePreviewUrl } from '@yourweb/core/lib/preview/live-preview';
import { Users } from '@yourweb/core/payload/collections/Users';
import { seamstressSeedPack } from '@/content/seed';
import { seamstressContentGuide } from '@/content/mcp-guide';

const dirname = path.dirname(fileURLToPath(import.meta.url));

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
    db: mongooseAdapter({ url: requireEnv('DATABASE_URI') }),
    seedPack: seamstressSeedPack,
    mcp: {
      contentGuide: seamstressContentGuide,
      serverName: 'yourseamstress.ca CMS',
    },
  }),
);
