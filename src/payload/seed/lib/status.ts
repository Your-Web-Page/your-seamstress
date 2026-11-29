import type { Payload } from 'payload';
import { FAQ_GROUPS } from '../faqs';
import { POST_CATEGORIES, POSTS } from '../posts';
import { PROJECT_TYPES, PROJECTS } from '../projects';
import { SERVICES } from '../services';
import { TESTIMONIALS } from '../testimonials';
import { FORM_COUNT } from '../forms';
import { MACROS } from '../macros';
import { PAGE_COUNT } from '../pages';
import type { SeedStatus } from './types';

/** Mirrors seedPostCategories: the standard list plus any seed category. */
const POST_CATEGORY_COUNT = new Set([
  ...POST_CATEGORIES.filter((title) => title !== 'All'),
  ...POSTS.map((post) => post.category),
]).size;

export async function getPayloadSeedStatus(payload: Payload): Promise<SeedStatus> {
  const [services, projectTypes, projects, postCategories, posts, faqs, testimonials, macros, pages, forms] =
    await Promise.all([
      payload.count({ collection: 'services', overrideAccess: true }),
      payload.count({ collection: 'project-types', overrideAccess: true }),
      payload.count({ collection: 'projects', overrideAccess: true }),
      payload.count({ collection: 'post-categories', overrideAccess: true }),
      payload.count({ collection: 'posts', overrideAccess: true }),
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
      faqs: FAQ_GROUPS.reduce((sum, group) => sum + group.items.length, 0),
      testimonials: TESTIMONIALS.length,
      macros: MACROS.length,
      pages: PAGE_COUNT,
      forms: FORM_COUNT,
    },
  };
}
