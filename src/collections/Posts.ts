/**
 * Payload CMS collection configuration for blog posts, including rich-text
 * content, categories, publish metadata, and draft/live-preview support.
 */

import type { CollectionConfig } from 'payload';
import { isAuthenticated } from '@your-web-page/yourweb-core/payload/access';
import { cmsCollectionCacheHooks } from '@your-web-page/yourweb-core/cache';
import { livePreviewBreakpoints, livePreviewUrl } from '@your-web-page/yourweb-core/lib/preview/live-preview';
import { makeSlugHook, slugField } from '@your-web-page/yourweb-core/payload/fields/slug';
import { postsEditor } from './posts/editor';
import { stampPostAuthor, stampPublishDate } from './posts/hooks';
import {
  macroField,
  macroTextareaField,
  macroTextField,
} from '@your-web-page/yourweb-core/payload/fields/macroField';
import { collectionLabels } from '@your-web-page/yourweb-core/lib/site/collection-labels';
import { isSectionEnabled } from '@your-web-page/yourweb-core/lib/site/section-flags';


/** A date-only value that survives a UTC round-trip, so Feb 30 is rejected. */
function isRealIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** Collection of blog posts with public read access restricted to published entries. */
export const Posts: CollectionConfig = {
  slug: 'posts',
  custom: { cmsCacheHooks: true },
  labels: collectionLabels('posts'),
  admin: {
    group: 'Posts',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishDate', 'readTime'],
    livePreview: {
      url: ({ data, req }) => livePreviewUrl({ data, collectionSlug: 'posts', payload: req.payload }),
      breakpoints: livePreviewBreakpoints,
    },
  },
  access: {
    // Public reads stay available so feeds and sitemaps can still read the
    // documents they are told to skip; the section switch removes them from
    // every public surface instead. Writes are closed while it is off.
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: (args) => isSectionEnabled('posts') && isAuthenticated(args),
    update: (args) => isSectionEnabled('posts') && isAuthenticated(args),
    delete: (args) => isSectionEnabled('posts') && isAuthenticated(args),
  },
  hooks: {
    ...cmsCollectionCacheHooks('posts'),
    beforeValidate: [makeSlugHook('title')],
    beforeChange: [stampPublishDate, stampPostAuthor],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            macroTextField({ name: 'title', required: true }),
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
            },
            macroTextareaField({ name: 'excerpt', required: true }),
            macroField({
              name: 'content',
              type: 'richText',
              required: true,
              editor: postsEditor(),
            }),
            {
              name: 'category',
              type: 'relationship',
              relationTo: 'post-categories',
              required: true,
              admin: {
                allowCreate: true,
                allowEdit: true,
              },
            },
            {
              name: 'tags',
              type: 'array',
              required: true,
              fields: [macroTextField({ name: 'tag', required: true })],
            },
            {
              type: 'row',
              fields: [
                // The published date is display copy; isoDate stays the
                // machine-readable value feeds and <time> elements use.
                macroTextField({
                  name: 'publishDate',
                  required: true,
                  admin: { width: '40%' },
                }),
                {
                  name: 'isoDate',
                  type: 'text',
                  required: true,
                  admin: { width: '35%' },
                  // Feeds, structured data and <time> parse this as a date-only
                  // value; a timestamp or typo throws in those renderers. The
                  // custom validator replaces Payload's required check, so it
                  // has to reject empty values itself, and the hook trims so the
                  // stored value is what the renderers can parse.
                  hooks: {
                    beforeValidate: [
                      ({ value }: { value?: unknown }) =>
                        typeof value === 'string' ? value.trim() : value,
                    ],
                  },
                  validate: (value: string | null | undefined) => {
                    if (typeof value !== 'string' || !value.trim()) {
                      return 'This field is required.';
                    }
                    return isRealIsoDate(value.trim())
                      ? true
                      : 'Use a real date in YYYY-MM-DD format.';
                  },
                },
                {
                  name: 'readTime',
                  type: 'number',
                  required: true,
                  min: 1,
                  admin: { width: '25%' },
                },
              ],
            },
          ],
        },
      ],
    },
    slugField('title'),
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        position: 'sidebar',
      },
    },
  ],
  versions: {
    drafts: {
      autosave: true,
      schedulePublish: { timeFormat: 'h:mm aa', timeIntervals: 15 },
    },
  },
};
