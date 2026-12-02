import { configureSiteRuntime } from '@your-web-page/yourweb-core';
import { configureSiteTimeZone } from '@your-web-page/yourweb-core/lib/site/site-timezone';

// Payload config configures this at boot; unit tests call core helpers
// directly, so give them the same site timezone.
configureSiteTimeZone('America/Halifax');

// Core ships no content groups of its own, so the runtime is empty until a
// site declares one. Tests read core helpers directly (routes, links, live
// preview, MCP, seed status), so declare a fixture site before any test module
// loads.
//
// This is a fixture, not the production definition: its labels are the plain
// English defaults the helpers fall back to. Projects, Posts and Services have
// a slug field and therefore per-entry pages; Testimonials and FAQs render on
// their landing page only, exactly like the real schemas.
configureSiteRuntime({
  pageSlug: 'pages',
  page: { slug: 'pages', fields: [{ name: 'slug', type: 'text' }] } as never,
  groups: [
    {
      key: 'projects',
      label: 'Projects',
      singularLabel: 'Project',
      pluralLabel: 'Projects',
      slug: 'projects',
      page: { slug: 'projects-page', fields: [] } as never,
      collection: {
        slug: 'projects',
        fields: [
          { name: 'slug', type: 'text' },
          { name: 'type', type: 'relationship', relationTo: 'project-types' },
        ],
      } as never,
    },
    {
      key: 'posts',
      label: 'Posts',
      singularLabel: 'Post',
      pluralLabel: 'Posts',
      slug: 'posts',
      feed: true,
      page: { slug: 'posts-page', fields: [] } as never,
      collection: {
        slug: 'posts',
        fields: [
          { name: 'slug', type: 'text' },
          { name: 'category', type: 'relationship', relationTo: 'post-categories' },
        ],
      } as never,
    },
    {
      key: 'services',
      label: 'Services',
      singularLabel: 'Service',
      pluralLabel: 'Services',
      slug: 'services',
      page: { slug: 'services-page', fields: [] } as never,
      collection: { slug: 'services', fields: [{ name: 'slug', type: 'text' }] } as never,
    },
    {
      key: 'testimonials',
      label: 'Testimonials',
      singularLabel: 'Testimonial',
      pluralLabel: 'Testimonials',
      slug: 'testimonials',
      page: { slug: 'testimonials-page', fields: [] } as never,
      collection: {
        slug: 'testimonials',
        fields: [{ name: 'source', type: 'relationship', relationTo: 'testimonial-sources' }],
      } as never,
    },
    {
      key: 'faqs',
      label: 'FAQs',
      singularLabel: 'FAQ',
      pluralLabel: 'FAQs',
      slug: 'faq',
      page: { slug: 'faqs-page', fields: [] } as never,
      collection: {
        slug: 'faqs',
        fields: [{ name: 'category', type: 'relationship', relationTo: 'faq-categories' }],
      } as never,
    },
  ],
});
