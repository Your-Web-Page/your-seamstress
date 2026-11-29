import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';

/**
 * Where a client review was published. Keeping this separate from the quote
 * lets the public testimonial tabs group and label reviews without repeating
 * free-text source labels on every entry.
 */
export const TestimonialSources: CollectionConfig = {
  slug: 'testimonial-sources',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'sortOrder', 'updatedAt'],
    description:
      'Google, Facebook, Instagram, Yelp, and any other review source. A source only gets a tab when at least one approved testimonial uses it.',
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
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
      defaultValue: 100,
      admin: {
        description: 'Lower numbers appear first in the testimonial tabs.',
      },
    },
  ],
  timestamps: true,
};
