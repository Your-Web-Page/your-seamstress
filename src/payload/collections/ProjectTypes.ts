/** Module for project types (payload/collections/ProjectTypes.ts). */
import type { CollectionConfig } from 'payload';
import { publicReadAdminWrite } from '@/payload/access';
import { cmsCollectionCacheHooks } from '@/lib/cache/cms-cache';
import { makeSlugHook, slugField } from '@/payload/fields/slug';
import { sectionTaxonomyLabels } from '@/lib/site/collection-labels';

/** ProjectTypes. */
export const ProjectTypes: CollectionConfig = {
  slug: 'project-types',
  labels: sectionTaxonomyLabels('projects', { singular: 'Type', plural: 'Types' }),
  admin: {
    group: 'Projects',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'sortOrder'],
  },
  access: publicReadAdminWrite,
  hooks: {
    ...cmsCollectionCacheHooks('project-types'),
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
