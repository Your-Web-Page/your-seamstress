import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { makeSlugHook, slugField } from '../fields/slug';

export const NewsletterCategories: CollectionConfig = {
  slug: 'newsletter-categories',
  labels: { singular: 'Newsletter Category', plural: 'Newsletter Categories' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'sortOrder'],
    description:
      'Categories newsletter issues can be filed under. Add a row here and it appears in the category filter on /newsletters.',
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    ...cmsCollectionCacheHooks('newsletter-categories'),
    beforeValidate: [makeSlugHook('title')],
  },
  fields: [
    slugField('title'),
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      unique: true,
    },
  ],
};
