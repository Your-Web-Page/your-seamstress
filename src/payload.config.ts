/**
 * Site backend definition.
 *
 * The assembly lives in `@your-web-page/yourweb-core`; this file supplies what is
 * genuinely site-specific: its page/content schema, admin panel, database
 * adapter, content pack and MCP copy. Core supplies the shared system schema,
 * plugins, uploads, jobs and migrations.
 */

import { mongooseAdapter } from '@payloadcms/db-mongodb';
import path from 'path';
import { fileURLToPath } from 'url';
import { createPayloadConfig, defineSite } from '@your-web-page/yourweb-core';
import { Faqs } from '@/collections/Faqs';
import { Pages } from '@/collections/Pages';
import { Posts } from '@/collections/Posts';
import { Projects } from '@/collections/Projects';
import { Services } from '@/collections/Services';
import { Testimonials } from '@/collections/Testimonials';
import {
  FaqsPage,
  PostsPage,
  ProjectsPage,
  ServicesPage,
  TestimonialsPage,
} from '@/globals/SectionPages';
import { coreTimezones } from '@your-web-page/yourweb-core/payload/site-defaults';
import { requireEnv } from '@your-web-page/yourweb-core/lib/http/env';
import { seamstressSeedPack } from '@/content/seed';
import { SITE_EMAIL } from '@/content/email/settings';
import { seamstressContentGuide } from '@/content/mcp-guide';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const databaseURI = requireEnv('DATABASE_URI');

export default createPayloadConfig(
  defineSite({
    brand: 'Your Seamstress',
    // The page collection and each landing-page/child-collection pair are the
    // site's configuration. Core applies the singular-slug contract and
    // generates Settings, routing, links, SEO and cache wiring around them.
    page: Pages,
    groupCollection: [
      {
        key: 'projects',
        page: ProjectsPage,
        collection: Projects,
        label: 'From the Shop',
        singularLabel: 'From the Shop',
        pluralLabel: 'From the Shop',
        slug: 'from-the-shop',
      },
      {
        key: 'posts',
        page: PostsPage,
        collection: Posts,
        label: 'Threads',
        singularLabel: 'Thread',
        pluralLabel: 'Threads',
        slug: 'threads',
      },
      {
        key: 'services',
        page: ServicesPage,
        collection: Services,
        label: 'Services',
        singularLabel: 'Service',
        pluralLabel: 'Services',
        slug: 'services',
      },
      {
        key: 'testimonials',
        page: TestimonialsPage,
        collection: Testimonials,
        label: 'Kind Words',
        singularLabel: 'Kind Word',
        pluralLabel: 'Kind Words',
        slug: 'kind-words',
      },
      {
        key: 'faqs',
        page: FaqsPage,
        collection: Faqs,
        label: 'FAQs',
        singularLabel: 'FAQ',
        pluralLabel: 'FAQs',
        slug: 'faqs',
      },
    ],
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
    // The timezone is shared by post dates, feeds, structured data and
    // form-email timestamps.
    timeZone: SITE_EMAIL.timeZone,
    defaultToEmail: '{{macros-email}}',
    seedPack: seamstressSeedPack,
    mcp: {
      contentGuide: seamstressContentGuide,
      serverName: 'yourseamstress.ca CMS',
    },
  }),
);
