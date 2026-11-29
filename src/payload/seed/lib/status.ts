/** Module for status (payload/seed/lib/status.ts). */
import type { Payload } from 'payload';
import { FAQ_GROUPS } from '@/payload/seed/faqs';
import { POST_CATEGORIES, POSTS } from '@/payload/seed/posts';
import { PROJECT_TYPES, PROJECTS } from '@/payload/seed/projects';
import { SERVICES } from '@/payload/seed/services';
import { TESTIMONIALS } from '@/payload/seed/testimonials';
import { FORM_COUNT } from '@/payload/seed/forms';
import { MACROS } from '@/payload/seed/macros';
import { PAGE_COUNT } from '@/payload/seed/pages';
import type { SeedStatus } from '@/payload/seed/lib/types';

/** Mirrors seedPostCategories: the standard list plus any seed category. */
const POST_CATEGORY_COUNT = new Set([
  ...POST_CATEGORIES.filter((title) => title !== 'All'),
  ...POSTS.map((post) => post.category),
]).size;

/** getPayloadSeedStatus. */
export async function getPayloadSeedStatus(payload: Payload): Promise<SeedStatus> {
  const [services, projectTypes, projects, postCategories, posts, faqCategories, faqs, testimonials, macros, pages, forms] =
    await Promise.all([
      payload.count({ collection: 'services', overrideAccess: true }),
      payload.count({ collection: 'project-types', overrideAccess: true }),
      payload.count({ collection: 'projects', overrideAccess: true }),
      payload.count({ collection: 'post-categories', overrideAccess: true }),
      payload.count({ collection: 'posts', overrideAccess: true }),
      payload.count({ collection: 'faq-categories', overrideAccess: true }),
      payload.count({ collection: 'faqs', overrideAccess: true }),
      payload.count({ collection: 'testimonials', overrideAccess: true }),
      payload.count({ collection: 'macros', overrideAccess: true }),
      payload.count({ collection: 'pages', overrideAccess: true }),
      payload.count({ collection: 'forms', overrideAccess: true }),
    ]);

  return {
    counts: {
      services: services.totalDocs,
      projectTypes: projectTypes.totalDocs,
      projects: projects.totalDocs,
      postCategories: postCategories.totalDocs,
      posts: posts.totalDocs,
      faqCategories: faqCategories.totalDocs,
      faqs: faqs.totalDocs,
      testimonials: testimonials.totalDocs,
      macros: macros.totalDocs,
      pages: pages.totalDocs,
      forms: forms.totalDocs,
    },
    totals: {
      services: SERVICES.length,
      projectTypes: PROJECT_TYPES.length,
      projects: PROJECTS.length,
      postCategories: POST_CATEGORY_COUNT,
      posts: POSTS.length,
      faqCategories: FAQ_GROUPS.length,
      faqs: FAQ_GROUPS.reduce((sum, group) => sum + group.items.length, 0),
      testimonials: TESTIMONIALS.length,
      macros: MACROS.length,
      pages: PAGE_COUNT,
      forms: FORM_COUNT,
    },
  };
}
