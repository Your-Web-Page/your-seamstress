import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { makeSlugHook, slugField } from '../fields/slug';

export const PostCategories: CollectionConfig = {
  slug: 'post-categories',
  labels: { singular: 'Post Category', plural: 'Post Categories' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'sortOrder'],
    description:
      'Categories posts can be filed under. Rename a category here and every post using it updates; add a row to extend the category filter on the posts page.',
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    ...cmsCollectionCacheHooks('post-categories'),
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
