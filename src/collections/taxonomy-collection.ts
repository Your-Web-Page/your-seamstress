/**
 * Site-local taxonomy factory.
 *
 * Core ships no content collections, so the site owns both the taxonomy
 * definitions and this shared shape. Keeping one factory means the four
 * taxonomies cannot drift in access, labels, slugs or cache hooks.
 */
import type { CollectionConfig } from 'payload';
import {
  isAuthenticated,
  publicReadAdminWrite,
} from '@your-web-page/yourweb-core/payload/access';
import { cmsCollectionCacheHooks } from '@your-web-page/yourweb-core/cache';
import { isSectionEnabled } from '@your-web-page/yourweb-core/lib/site/section-flags';
import { makeSlugHook, slugField } from '@your-web-page/yourweb-core/payload/fields/slug';
import { macroTextField } from '@your-web-page/yourweb-core/payload/fields/macroField';
import { sectionTaxonomyLabels } from '@your-web-page/yourweb-core/lib/site/collection-labels';

/** The section keys that own a taxonomy. */
export type TaxonomySection = 'projects' | 'posts' | 'testimonials' | 'faqs';

/** Options for one site-owned taxonomy collection. */
export interface TaxonomyCollectionOptions {
  slug: string;
  /** The section whose Settings label and enable switch apply. */
  section: TaxonomySection;
  /** The word after the section's singular label, e.g. Type / Categories. */
  kind: { singular: string; plural: string };
  adminGroup: string;
  /** Title field; `name` is used by taxonomies without a slug. */
  titleField?: 'title' | 'name';
  /** Add the shared slug field and generate it from the title. */
  withSlug?: boolean;
  /** Close writes while the owning section is disabled in Settings. */
  guarded?: boolean;
  titleIndex?: boolean;
  defaultColumns?: string[];
}

/** Build one taxonomy collection around the shared site conventions. */
export function taxonomyCollection(options: TaxonomyCollectionOptions): CollectionConfig {
  const titleField = options.titleField ?? 'title';
  const withSlug = options.withSlug ?? true;

  return {
    slug: options.slug,
    labels: sectionTaxonomyLabels(options.section, options.kind),
    admin: {
      group: options.adminGroup,
      useAsTitle: titleField,
      defaultColumns:
        options.defaultColumns ?? [titleField, ...(withSlug ? ['slug'] : []), 'sortOrder'],
    },
    access: options.guarded
      ? {
          read: (): boolean => true,
          create: (args) => isSectionEnabled(options.section) && isAuthenticated(args),
          update: (args) => isSectionEnabled(options.section) && isAuthenticated(args),
          delete: (args) => isSectionEnabled(options.section) && isAuthenticated(args),
        }
      : publicReadAdminWrite,
    hooks: {
      ...cmsCollectionCacheHooks(options.slug),
      ...(withSlug ? { beforeValidate: [makeSlugHook(titleField)] } : {}),
    },
    fields: [
      macroTextField({
        name: titleField,
        required: true,
        unique: true,
        ...(options.titleIndex ? { index: true } : {}),
      }),
      ...(withSlug ? [slugField(titleField)] : []),
      {
        name: 'sortOrder',
        type: 'number',
        ...(withSlug ? { admin: { position: 'sidebar' as const } } : {}),
      },
    ],
    timestamps: true,
  };
}
