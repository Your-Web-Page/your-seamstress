/** Module for testimonial sources (payload/collections/TestimonialSources.ts). */
import type { CollectionConfig } from 'payload';
import { publicReadAdminWrite } from '@/payload/access';
import { cmsCollectionCacheHooks } from '@/lib/cache/cms-cache';

/**
 * Where a client review was published. Keeping this separate from the quote
 * lets the public testimonial tabs group and label reviews without repeating
 * free-text source labels on every entry.
 */
export const TestimonialSources: CollectionConfig = {
  slug: 'testimonial-sources',
  admin: {
    group: 'Testimonials',
    useAsTitle: 'name',
    defaultColumns: ['name', 'sortOrder', 'updatedAt'],
  },
  access: publicReadAdminWrite,
  hooks: cmsCollectionCacheHooks('testimonial-sources'),
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'sortOrder',
      type: 'number',
    },
  ],
  timestamps: true,
};
