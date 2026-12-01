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
import {
  POST_PUBLISHING_PLACEMENTS,
  PROJECT_PUBLISHING_PLACEMENTS,
} from '@/content/seed/globals';
import { renderPostEmail } from '@/content/email/post-email';
import { SITE_EMAIL } from '@/content/email/settings';
import { withSocialEmail } from '@/payload/settings-email';
import { withPublishingLabels } from '@/payload/publishing-labels';
import {
  ensurePublishingDefaults,
  withPublishingSetupFields,
} from '@/payload/publishing-defaults';
import { seamstressContentGuide } from '@/content/mcp-guide';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const databaseURI = requireEnv('DATABASE_URI');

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
    // Every social placement starts on with the seeded copy, so an unseeded or
    // freshly installed site publishes everywhere by default. Email is enabled
    // by the seeded publishing page because its HTML is site content. The group
    // pages and each entry can still turn individual placements off.
    collectionPublishing: {
      posts: {
        placements: {
          'facebook-feed': POST_PUBLISHING_PLACEMENTS.facebookFeed,
          'facebook-story': POST_PUBLISHING_PLACEMENTS.facebookStory,
          'instagram-feed': POST_PUBLISHING_PLACEMENTS.instagramFeed,
          'instagram-story': POST_PUBLISHING_PLACEMENTS.instagramStory,
          'google-updates': POST_PUBLISHING_PLACEMENTS.googleUpdates,
          'linkedin-feed': POST_PUBLISHING_PLACEMENTS.linkedinFeed,
        },
      },
      projects: {
        placements: {
          'facebook-feed': PROJECT_PUBLISHING_PLACEMENTS.facebookFeed,
          'facebook-story': PROJECT_PUBLISHING_PLACEMENTS.facebookStory,
          'instagram-feed': PROJECT_PUBLISHING_PLACEMENTS.instagramFeed,
          'instagram-story': PROJECT_PUBLISHING_PLACEMENTS.instagramStory,
          'google-updates': PROJECT_PUBLISHING_PLACEMENTS.googleUpdates,
          'google-photos': PROJECT_PUBLISHING_PLACEMENTS.googlePhotos,
          'linkedin-feed': PROJECT_PUBLISHING_PLACEMENTS.linkedinFeed,
        },
      },
    },
    extendGlobals: (globals) =>
      withPublishingSetupFields(withPublishingLabels(withSocialEmail(globals))),
    onInit: ensurePublishingDefaults,
    seedPack: seamstressSeedPack,
    mcp: {
      contentGuide: seamstressContentGuide,
      serverName: 'yourseamstress.ca CMS',
    },
  }),
);
