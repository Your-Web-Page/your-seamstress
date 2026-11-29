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
} from './cms/types';

export { getCmsFaqGroups, getCmsFeaturedFaqs } from './cms/faqs';
export { getCmsFooter, getCmsNavigation, getCmsSettings } from './cms/globals';
export { getCmsMacros } from './cms/macros';
export { getCmsPostCategories } from './cms/postCategories';
export { getCmsPostBySlug, getCmsPosts } from './cms/posts';
export { getCmsPage, getCmsPages } from './cms/pages';
export { getCmsProjectBySlug, getCmsProjects } from './cms/projects';
export { getCmsServiceBySlug, getCmsServices } from './cms/services';
export { getCmsApprovedTestimonials } from './cms/testimonials';

export { resolvePageContent, type ResolvedPage } from './cms/resolve-page';
