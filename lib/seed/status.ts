import type { Payload } from 'payload';
import { FAQ_GROUPS } from '@/data/faqs';
import { THREAD_CATEGORIES, THREADS } from '@/data/threads';
import { PROJECTS } from '@/data/projects';
import { SERVICES } from '@/data/services';
import { TESTIMONIALS } from '@/data/testimonials';
import { FORM_COUNT } from './forms';
import { MACROS } from './macros';
import { PAGE_COUNT } from './pages';
import type { SeedStatus } from './types';

/** Mirrors seedThreadCategories: the standard list plus any seed category. */
const THREAD_CATEGORY_COUNT = new Set([
  ...THREAD_CATEGORIES.filter((title) => title !== 'All'),
  ...THREADS.map((thread) => thread.category),
]).size;

export async function getPayloadSeedStatus(payload: Payload): Promise<SeedStatus> {
  const [services, projects, newsletterCategories, newsletter, faqs, testimonials, macros, pages, forms] =
    await Promise.all([
      payload.count({ collection: 'services', overrideAccess: true }),
      payload.count({ collection: 'projects', overrideAccess: true }),
      payload.count({ collection: 'newsletter-categories', overrideAccess: true }),
      payload.count({ collection: 'newsletter', overrideAccess: true }),
      payload.count({ collection: 'faqs', overrideAccess: true }),
      payload.count({ collection: 'testimonials', overrideAccess: true }),
      payload.count({ collection: 'macros', overrideAccess: true }),
      payload.count({ collection: 'pages', overrideAccess: true }),
      payload.count({ collection: 'forms', overrideAccess: true }),
    ]);

  return {
    counts: {
      services: services.totalDocs,
      projects: projects.totalDocs,
      newsletterCategories: newsletterCategories.totalDocs,
      newsletter: newsletter.totalDocs,
      faqs: faqs.totalDocs,
      testimonials: testimonials.totalDocs,
      macros: macros.totalDocs,
      pages: pages.totalDocs,
      forms: forms.totalDocs,
    },
    totals: {
      services: SERVICES.length,
      projects: PROJECTS.length,
      newsletterCategories: THREAD_CATEGORY_COUNT,
      newsletter: THREADS.length,
      faqs: FAQ_GROUPS.reduce((sum, group) => sum + group.items.length, 0),
      testimonials: TESTIMONIALS.length,
      macros: MACROS.length,
      pages: PAGE_COUNT,
      forms: FORM_COUNT,
    },
  };
}
