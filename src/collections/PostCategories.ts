/** Post categories taxonomy. Site-owned: core ships no content collections. */
import type { CollectionConfig } from 'payload';
import { taxonomyCollection } from './taxonomy-collection';

/** Categories an entry in Threads can be filed under. */
export const PostCategories: CollectionConfig = taxonomyCollection({
  slug: 'post-categories',
  section: 'posts',
  kind: { singular: 'Category', plural: 'Categories' },
  adminGroup: 'Posts',
});
