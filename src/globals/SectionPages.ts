/**
 * The section landing pages live in globals instead of the Pages collection.
 * Their public URL, visible name and visibility come from Settings → Sections,
 * so changing a slug, label or switch needs no page edit.
 */
import type { GlobalConfig } from 'payload';
import { cmsGlobalCacheHooks } from '@your-web-page/yourweb-core/cache';
import { livePreviewBreakpoints, livePreviewUrl } from '@your-web-page/yourweb-core/lib/preview/live-preview';
import { sectionPageLabel } from '@your-web-page/yourweb-core/lib/site/collection-labels';
import { pageLayoutField } from '@your-web-page/yourweb-core/payload/fields/pageLayout';

/** The landing-page global for each section. */
export const SECTION_PAGE_GLOBALS = {
  projects: 'projects-page',
  posts: 'posts-page',
  services: 'services-page',
  testimonials: 'testimonials-page',
  faqs: 'faqs-page',
} as const;

type SectionKey = keyof typeof SECTION_PAGE_GLOBALS;

/** The admin nav group for each landing global, owned by this site. */
const SECTION_PAGE_ADMIN_GROUP: Record<SectionKey, string> = {
  projects: 'Projects',
  posts: 'Posts',
  services: 'Services',
  testimonials: 'Testimonials',
  faqs: 'FAQs',
};

/** Build one section landing page global with the shared page blocks. */
function sectionPageGlobal({
  slug,
  section,
}: {
  slug: string;
  section: SectionKey;
}): GlobalConfig {
  return {
    slug,
    label: () => sectionPageLabel(section as any),
    admin: {
      group: SECTION_PAGE_ADMIN_GROUP[section],
      livePreview: {
        url: ({ req }) =>
          livePreviewUrl({ data: {}, globalSlug: slug, payload: req.payload }),
        breakpoints: livePreviewBreakpoints,
        openByDefault: false,
      },
    },
    access: {
      read: () => true,
      update: ({ req }) => Boolean(req.user),
    },
    hooks: {
      ...cmsGlobalCacheHooks(slug),
    },
    custom: { cmsCacheHooks: true },
    // The SEO plugin adds the SEO tab (title, description, image and preview)
    // to every section page global.
    fields: [pageLayoutField],
  };
}

/** The Projects section landing page. */
export const ProjectsPage = sectionPageGlobal({
  slug: SECTION_PAGE_GLOBALS.projects,
  section: 'projects',
});

/** The Posts section landing page. */
export const PostsPage = sectionPageGlobal({
  slug: SECTION_PAGE_GLOBALS.posts,
  section: 'posts',
});

/** The Services section landing page. */
export const ServicesPage = sectionPageGlobal({
  slug: SECTION_PAGE_GLOBALS.services,
  section: 'services',
});

/** The Testimonials section landing page. */
export const TestimonialsPage = sectionPageGlobal({
  slug: SECTION_PAGE_GLOBALS.testimonials,
  section: 'testimonials',
});

/** The FAQs section landing page. */
export const FaqsPage = sectionPageGlobal({
  slug: SECTION_PAGE_GLOBALS.faqs,
  section: 'faqs',
});

/** All section page globals, ready for the Payload config. */
export const SECTION_PAGES = [
  ProjectsPage,
  PostsPage,
  ServicesPage,
  TestimonialsPage,
  FaqsPage,
];
