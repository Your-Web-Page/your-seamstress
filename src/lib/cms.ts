/**
 * Barrel module re-exporting public CMS query helpers and domain types.
 */

export type {
  FaqGroup,
  FaqItem,
  MediaAsset,
  PostCategory,
  PostCategoryEntry,
  PostEntry,
  PostSection,
  Project,
  ProjectType,
  Service,
  Testimonial,
} from '@/lib/cms/types';

export { getCmsFaqGroups, getCmsFeaturedFaqs } from '@/lib/cms/faqs';
export { getCmsFooter, getCmsNavigation, getCmsSectionPage, getCmsSettings } from '@/lib/cms/globals';
export { getCmsMacros } from '@/lib/cms/macros';
export { getCmsPostCategories } from '@/lib/cms/postCategories';
export { getCmsPostBySlug, getCmsPosts } from '@/lib/cms/posts';
export { getCmsPage, getCmsPages } from '@/lib/cms/pages';
export { getCmsProjectBySlug, getCmsProjects } from '@/lib/cms/projects';
export { getCmsServiceBySlug, getCmsServices } from '@/lib/cms/services';
export { getCmsApprovedTestimonials } from '@/lib/cms/testimonials';

export { resolvePageContent, type ResolvedPage } from '@/lib/cms/resolve-page';
