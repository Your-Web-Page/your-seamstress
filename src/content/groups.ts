/**
 * The site's content sections.
 *
 * Each group pairs a landing-page global with its child collection and names
 * the taxonomy collections its entries reference. Core derives cache tags,
 * search labels, seed wiping and seed status from these declarations, so a
 * group owns its taxonomy vocabulary without core keeping a list of sections.
 */
import type { GroupCollectionDefinition } from '@your-web-page/yourweb-core';
import { FaqCategories } from '@/collections/FaqCategories';
import { Faqs } from '@/collections/Faqs';
import { PostCategories } from '@/collections/PostCategories';
import { Posts } from '@/collections/Posts';
import { ProjectTypes } from '@/collections/ProjectTypes';
import { Projects } from '@/collections/Projects';
import { Services } from '@/collections/Services';
import { TestimonialSources } from '@/collections/TestimonialSources';
import { Testimonials } from '@/collections/Testimonials';
import {
  FaqsPage,
  PostsPage,
  ProjectsPage,
  ServicesPage,
  TestimonialsPage,
} from '@/globals/SectionPages';

/** Every generated section, in admin and routing order. */
export const siteGroups: GroupCollectionDefinition[] = [
  {
    key: 'projects',
    page: ProjectsPage,
    collection: Projects,
    label: 'From the Shop',
    singularLabel: 'From the Shop',
    pluralLabel: 'From the Shop',
    slug: 'from-the-shop',
    taxonomies: [ProjectTypes],
    social: {
      facebookPost: true,
      facebookStory: true,
      instagramPost: true,
      instagramStory: true,
      googleUpdate: true,
      googlePhoto: true,
      linkedinFeed: true,
      email: true,
    },
  },
  {
    key: 'posts',
    page: PostsPage,
    collection: Posts,
    label: 'Threads',
    singularLabel: 'Thread',
    pluralLabel: 'Threads',
    slug: 'threads',
    taxonomies: [PostCategories],
    // Threads drive the dated surfaces: the news sitemap and RSS.
    feed: true,
    social: {
      facebookPost: true,
      facebookStory: true,
      instagramPost: true,
      instagramStory: true,
      googleUpdate: true,
      googlePhoto: true,
      linkedinFeed: true,
      email: true,
    },
  },
  {
    key: 'services',
    page: ServicesPage,
    collection: Services,
    label: 'Services',
    singularLabel: 'Service',
    pluralLabel: 'Services',
    slug: 'services',
    // Services have no vocabulary of their own. An explicit empty list keeps
    // the group from falling back to any relationship a future field adds.
    taxonomies: [],
    social: {
      facebookPost: true,
      facebookStory: true,
      instagramPost: true,
      instagramStory: true,
      googleUpdate: true,
      googlePhoto: true,
      linkedinFeed: true,
      email: true,
    },
  },
  {
    key: 'testimonials',
    page: TestimonialsPage,
    collection: Testimonials,
    label: 'Kind Words',
    singularLabel: 'Kind Word',
    pluralLabel: 'Kind Words',
    slug: 'kind-words',
    taxonomies: [TestimonialSources],
    social: {
      facebookPost: true,
      instagramPost: true,
      googleUpdate: true,
      linkedinFeed: true,
      email: true,
    },
  },
  {
    key: 'faqs',
    page: FaqsPage,
    collection: Faqs,
    label: 'FAQs',
    singularLabel: 'FAQ',
    pluralLabel: 'FAQs',
    slug: 'faqs',
    taxonomies: [FaqCategories],
    social: {
      facebookPost: true,
      googleUpdate: true,
      linkedinFeed: true,
      email: true,
    },
  },
];
