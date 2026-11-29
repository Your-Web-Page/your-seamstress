import type { CollectionConfig } from 'payload';
import { cmsCollectionCacheHooks } from '../../lib/cms-cache';
import { makeSlugHook, slugField } from '../fields/slug';

export const ProjectTypes: CollectionConfig = {
  slug: 'project-types',
  labels: { singular: 'Project Type', plural: 'Project Types' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'sortOrder'],
    description:
      'Types projects can be filed under. Rename a type here and every project using it updates; add a row to extend the type filter on the gallery page.',
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    ...cmsCollectionCacheHooks('project-types'),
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
