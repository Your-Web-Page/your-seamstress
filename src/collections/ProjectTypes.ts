/** Project types taxonomy. Site-owned: core ships no content collections. */
import type { CollectionConfig } from 'payload';
import { taxonomyCollection } from './taxonomy-collection';

/** Types an entry in From the Shop can be filed under. */
export const ProjectTypes: CollectionConfig = taxonomyCollection({
  slug: 'project-types',
  section: 'projects',
  kind: { singular: 'Type', plural: 'Types' },
  adminGroup: 'Projects',
});
