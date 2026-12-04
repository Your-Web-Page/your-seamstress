/**
 * Site backend definition.
 *
 * The assembly lives in `@your-web-page/yourweb-core`; this file supplies what is
 * genuinely site-specific: its page/content schema, admin panel, database
 * adapter, content pack and MCP copy. Core supplies the shared system schema,
 * plugins, uploads, jobs and migrations.
 */

import { mongooseAdapter } from '@payloadcms/db-mongodb';
import { createPayloadConfig, defineSite } from '@your-web-page/yourweb-core';
import { Pages } from '@/collections/Pages';
import { siteTaxonomies } from '@/collections/taxonomies';
import { siteGroups } from '@/content/groups';
import { coreTimezones } from '@your-web-page/yourweb-core/payload/site-defaults';
import { requireEnv } from '@your-web-page/yourweb-core/lib/http/env';
import { seamstressSeedPack } from '@/content/seed';
import { synchronizeBrandNames } from '@/content/seed/brand-names';
import { SITE_EMAIL } from '@/content/email/settings';
import { socialEmailDocument } from '@/content/email/social';
import { COMPANY } from '@/content/seed/company';
import { seamstressContentGuide } from '@/content/mcp-guide';
import { extendSiteGlobals } from '@/payload/site-globals';
import { VisualEditorSettings } from '@/globals/VisualEditorSettings';

const databaseURI = requireEnv('DATABASE_URI');

export default createPayloadConfig(
  defineSite({
    brand: COMPANY.brand,
    // The page collection and each landing-page/child-collection pair are the
    // site's configuration. Core applies the singular-slug contract and
    // generates Settings, routing, links, SEO and cache wiring around them.
    page: Pages,
    groupCollection: siteGroups,
    admin: {
      // Core defaults to UTC; this site publishes and formats in Atlantic time.
      timezones: { ...coreTimezones, defaultTimezone: 'America/Halifax' },
      // Core finds the admin import map under app/(core)/(payload)/admin.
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
    // Site-owned taxonomies. Core ships no content collections, so the site
    // registers the taxonomies its groups declare. Core derives cache tags,
    // search labels and seed wiping from those declarations and the
    // relationships they select.
    collections: siteTaxonomies,
    // The live-editing global stays registered because core's preview routes
    // read it, but it is hidden from the sidebar: Site tools owns its switch.
    globals: [VisualEditorSettings],
    // Core's Site tools dashboard, the seed/cache panel inside Settings and the
    // live-editing global are rebound so one site-owned dashboard owns all three.
    extendGlobals: extendSiteGlobals,
    db: mongooseAdapter({ url: databaseURI }),
    // The timezone is shared by post dates, feeds, structured data and
    // form-email timestamps.
    timeZone: SITE_EMAIL.timeZone,
    defaultToEmail: '{{macros-email}}',
    seedPack: seamstressSeedPack,
    onInit: synchronizeBrandNames,
    social: {
      // The prototype runs safely without provider credentials. Live mode is
      // opt-in and still requires the app approvals listed in the docs.
      mock: (process.env.SOCIAL_MODE ?? '').trim() !== 'live',
      email: {
        brand: COMPANY.seoName,
        fromName: process.env.EMAIL_FROM_NAME || COMPANY.brand,
        fromAddress: process.env.EMAIL_FROM || COMPANY.email,
        replyTo: COMPANY.email,
        recipients: [COMPANY.email],
        postalAddress: COMPANY.mapAddress,
        // Every social email uses the same masthead, card and footer as the
        // contact-form notifications.
        document: socialEmailDocument,
      },
    },
    mcp: {
      contentGuide: seamstressContentGuide,
      serverName: 'yourseamstress.ca CMS',
    },
  }),
);
