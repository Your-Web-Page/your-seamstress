/**
 * The three section landing pages live in globals instead of the Pages
 * collection. Their public URL and visible name come from Settings → Section
 * routes, so changing a segment or label needs no page-slug edit.
 */
import type { GlobalConfig } from 'payload';
import { cmsGlobalCacheHooks } from '@/lib/cache/cms-cache';
import { livePreviewBreakpoints, livePreviewUrl } from '@/lib/preview/live-preview';
import { pageLayoutField } from '@/payload/fields/pageLayout';

/** Fixed global slugs used by the section page fetchers. */
export const SECTION_PAGE_GLOBALS = {
  projects: 'projects-page',
  posts: 'posts-page',
  services: 'services-page',
} as const;

/** Build one section landing page global with the shared page blocks. */
function sectionPageGlobal({
  slug,
  label,
  group,
}: {
  slug: string;
  label: string;
  group: string;
}): GlobalConfig {
  return {
    slug,
    label,
    admin: {
      group,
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
    fields: [
      {
        name: 'meta',
        type: 'group',
        label: 'SEO',
        fields: [
          { name: 'title', type: 'text' },
          { name: 'description', type: 'textarea' },
          { name: 'image', type: 'upload', relationTo: 'media' },
        ],
      },
      pageLayoutField,
    ],
  };
}

/** The Projects section landing page. */
export const ProjectsPage = sectionPageGlobal({
  slug: SECTION_PAGE_GLOBALS.projects,
  label: 'Projects page',
  group: 'Projects',
});

/** The Posts section landing page. */
export const PostsPage = sectionPageGlobal({
  slug: SECTION_PAGE_GLOBALS.posts,
  label: 'Posts page',
  group: 'Posts',
});

/** The Services section landing page. */
export const ServicesPage = sectionPageGlobal({
  slug: SECTION_PAGE_GLOBALS.services,
  label: 'Services page',
  group: 'Services',
});

/** All section page globals, ready for the Payload config. */
export const SECTION_PAGES = [ProjectsPage, PostsPage, ServicesPage];
