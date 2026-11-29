import type { CollectionConfig } from 'payload';
import { publicReadAdminWrite } from '../access';
import { cmsCollectionCacheHooks } from '../../lib/cache/cms-cache';
import { makeSlugHook, slugField } from '../fields/slug';

export const PostCategories: CollectionConfig = {
  slug: 'post-categories',
  labels: { singular: 'Post Category', plural: 'Post Categories' },
  admin: {
    group: 'Taxonomy',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'sortOrder'],
  },
  access: publicReadAdminWrite,
  hooks: {
    ...cmsCollectionCacheHooks('post-categories'),
    beforeValidate: [makeSlugHook('title')],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      unique: true,
    },
    slugField('title'),
    {
      name: 'sortOrder',
      type: 'number',
      admin: { position: 'sidebar' },
    },
  ],
};
