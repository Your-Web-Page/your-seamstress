/** FAQ categories taxonomy. Site-owned: core ships no content collections. */
import type { CollectionConfig } from 'payload';
import { taxonomyCollection } from './taxonomy-collection';

/**
 * Groups FAQ entries into topics. The FAQ page renders one accordion per
 * category, in sort order, so the category name is the visible section heading.
 */
export const FaqCategories: CollectionConfig = taxonomyCollection({
  slug: 'faq-categories',
  section: 'faqs',
  kind: { singular: 'Category', plural: 'Categories' },
  adminGroup: 'FAQs',
  guarded: true,
  titleIndex: true,
});
