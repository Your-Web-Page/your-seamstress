/**
 * Site backend definition.
 *
 * The assembly lives in `@abdulmalik813/yourweb-core`; this file supplies only what is
 * genuinely site-specific: its admin panel, database adapter, content pack and
 * MCP copy. Core supplies the schema, plugins, uploads, jobs and migrations.
 */

import { mongooseAdapter } from '@payloadcms/db-mongodb';
import path from 'path';
import { fileURLToPath } from 'url';
import { createPayloadConfig, defineSite } from '@abdulmalik813/yourweb-core';
import { requireEnv } from '@abdulmalik813/yourweb-core/lib/http/env';
import { seamstressSeedPack } from '@/content/seed';
import { seamstressContentGuide } from '@/content/mcp-guide';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default createPayloadConfig(
  defineSite({
    brand: 'Your Seamstress',
    admin: {
      importMap: {
        baseDir: path.resolve(dirname),
        // The admin route group now lives under the shared (core) backend group.
        importMapFile: path.resolve(
          dirname,
          'app/(core)/(payload)/admin/importMap.js',
        ),
      },
      meta: {
        // Payload falls back to its own favicons unless `icons` is provided, so
        // point the admin tab at the site's icons. The title suffix comes from
        // the brand above.
        icons: {
          icon: [
            { url: '/icons/android-chrome-192x192.png', type: 'image/png', sizes: '192x192' },
            { url: '/icons/favicon.ico', type: 'image/x-icon' },
          ],
          apple: [{ url: '/icons/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
        },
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
