/** Testimonial sources taxonomy. Site-owned: core ships no content collections. */
import type { CollectionConfig } from 'payload';
import { taxonomyCollection } from './taxonomy-collection';

/**
 * Where a client review was published. Keeping this separate from the quote
 * lets the public testimonial tabs group and label reviews without repeating
 * free-text source labels on every entry.
 */
export const TestimonialSources: CollectionConfig = taxonomyCollection({
  slug: 'testimonial-sources',
  section: 'testimonials',
  kind: { singular: 'Source', plural: 'Sources' },
  adminGroup: 'Testimonials',
  titleField: 'name',
  withSlug: false,
  guarded: true,
  titleIndex: true,
  defaultColumns: ['name', 'sortOrder', 'updatedAt'],
});
