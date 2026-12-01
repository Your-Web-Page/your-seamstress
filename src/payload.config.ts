/**
 * Site backend definition.
 *
 * The assembly lives in `@your-web-page/yourweb-core`; this file supplies only what is
 * genuinely site-specific: its admin panel, database adapter, content pack and
 * MCP copy. Core supplies the schema, plugins, uploads, jobs and migrations.
 */

import { mongooseAdapter } from '@payloadcms/db-mongodb';
import path from 'path';
import { fileURLToPath } from 'url';
import { createPayloadConfig, defineSite } from '@your-web-page/yourweb-core';
import { coreTimezones } from '@your-web-page/yourweb-core/payload/site-defaults';
import { requireEnv } from '@your-web-page/yourweb-core/lib/http/env';
import { seamstressSeedPack } from '@/content/seed';
import { renderPostEmail } from '@/content/email/post-email';
import { SITE_EMAIL } from '@/content/email/settings';
import {
  backfillSettingsEmail,
  withEmailMacroSync,
  withSettingsEmail,
  withSocialEmail,
} from '@/payload/settings-email';
import { seamstressContentGuide } from '@/content/mcp-guide';
import { Lookbook } from '@/payload/collections/Lookbook';
import { PRESS } from '@/lib/site-collections';
import {
  assertDemoDatabase,
  demoOverridesEnabled,
  overrideHeaderFields,
  overrideProjectFields,
} from '@/payload/overrides';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const databaseURI = requireEnv('DATABASE_URI');

// The demo overrides change stored field types, so they may only run against
// the disposable database named in DEMO_OVERRIDES_DATABASE.
if (demoOverridesEnabled) assertDemoDatabase(databaseURI);

export default createPayloadConfig(
  defineSite({
    brand: 'Your Seamstress',
    admin: {
      // Core defaults to UTC; this site publishes and formats in Atlantic time.
      timezones: { ...coreTimezones, defaultTimezone: 'America/Halifax' },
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
        // Core appends its own "View site", cache-clear and section-visibility
        // components. Only the site's wordmark is site-owned.
        beforeNavLinks: ['@/payload/components/admin/BrandNav#BrandNav'],
      },
    },
    db: mongooseAdapter({ url: databaseURI }),
    // Email HTML is site content; core only delivers it. The timezone is shared
    // by post dates, feeds, structured data and form-email timestamps.
    timeZone: SITE_EMAIL.timeZone,
    defaultToEmail: '{{macros-email}}',
    emailRenderer: renderPostEmail,
    // Feed/update/email defaults for the two core collections. Story adapters
    // are not enabled yet, so they stay off rather than pretending to publish.
    collectionPublishing: {
      posts: {
        placements: {
          'facebook-feed': { enabled: true },
          'instagram-feed': { enabled: true },
          'google-updates': { enabled: true },
          'linkedin-feed': { enabled: true },
          'email-feed': { enabled: true },
        },
      },
      projects: {
        placements: {
          'facebook-feed': { enabled: true },
          'instagram-feed': { enabled: true },
          'google-photos': { enabled: true },
          'linkedin-feed': { enabled: true },
        },
      },
    },
    siteCollections: [PRESS],
    collections: [Lookbook],
    // Field-type changes are destructive to existing data, so they stay off
    // unless DEMO_OVERRIDES=1 (see overrides.ts).
    extendCollections: (collections) => {
      const withEmail = withEmailMacroSync(collections);
      return demoOverridesEnabled ? overrideProjectFields(withEmail) : withEmail;
    },
    extendGlobals: (globals) => {
      const withEmail = withSocialEmail(withSettingsEmail(globals));
      return demoOverridesEnabled ? overrideHeaderFields(withEmail) : withEmail;
    },
    onInit: backfillSettingsEmail,
    seedPack: seamstressSeedPack,
    mcp: {
      contentGuide: seamstressContentGuide,
      serverName: 'yourseamstress.ca CMS',
    },
  }),
);
