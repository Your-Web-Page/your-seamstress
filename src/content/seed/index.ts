/**
 * This site's seed content and seed functions.
 *
 * Core owns the seeder, the wipe/normalization steps and the seed endpoint;
 * this module owns the copy, addresses, projects, posts and testimonials.
 */
import type { SeedPack } from '@your-web-page/yourweb-core/payload/seed';
import {
  seedFaqCategories,
  seedFaqs,
  seedPostCategories,
  seedPosts,
  seedProjectTypes,
  seedProjects,
  seedServices,
  seedTestimonialSources,
  seedTestimonials,
} from './collections';
import { FORM_COUNT, seedForms } from './forms';
import { FAQ_GROUPS } from './faqs';
import { seedNavigationAndFooter, seedSettings } from './globals';
import { MACROS, getSeedMacroMap, seedMacros } from './macros';
import { PAGE_COUNT, seedPages, seedSectionPages } from './pages';
import { POST_CATEGORIES, POSTS } from './posts';
import { PROJECT_TYPES, PROJECTS } from './projects';
import { SERVICES } from './services';
import { TESTIMONIALS, TESTIMONIAL_SOURCES } from './testimonials';
import { verifySeamstressSeed } from './verify';

/** Counts the seed status endpoint compares against the database. */
const totals = {
  services: SERVICES.length,
  // Taxonomies are keyed by their collection slug: the site owns those
  // collections, and core counts them from the declared relationships.
  'project-types': PROJECT_TYPES.length,
  projects: PROJECTS.length,
  'post-categories': new Set([
    ...POST_CATEGORIES.filter((title) => title !== 'All'),
    ...POSTS.map((post) => post.category),
  ]).size,
  posts: POSTS.length,
  'faq-categories': FAQ_GROUPS.length,
  faqs: FAQ_GROUPS.reduce((sum, group) => sum + group.items.length, 0),
  'testimonial-sources': TESTIMONIAL_SOURCES.length,
  testimonials: TESTIMONIALS.length,
  macros: MACROS.length,
  pages: PAGE_COUNT,
  forms: FORM_COUNT,
};

/** Your Seamstress seed content, consumed by core's generic seeder. */
export const seamstressSeedPack: SeedPack = {
  seedSettings,
  seedMacros,
  getMacroMap: getSeedMacroMap,
  seedForms,
  seedPages,
  seedSectionPages,
  seedServices,
  seedProjectTypes,
  seedProjects,
  seedPostCategories,
  seedPosts,
  seedFaqCategories,
  seedFaqs,
  seedTestimonialSources,
  seedTestimonials,
  seedNavigationAndFooter,
  verify: verifySeamstressSeed,
  totals,
};
