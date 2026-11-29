/**
 * Payload CMS upload collection for site images, including alt text, captions,
 * and licensing metadata.
 */

import type { CollectionConfig } from 'payload';
import { publicReadAdminWrite } from '@/payload/access';
import { cmsMediaCacheHooks } from '@/lib/cache/cms-cache';

/** Collection storing uploaded and URL-pasted image assets. */
export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Media',
    useAsTitle: 'alt',
    defaultColumns: ['alt', 'filename', 'mimeType', 'updatedAt'],
  },
  access: publicReadAdminWrite,
  hooks: cmsMediaCacheHooks(),
  upload: {
    adminThumbnail: 'thumbnail',
    mimeTypes: ['image/*'],
    // Agents and editors can hand us an image URL instead of raw bytes. Picsum
    // redirects to its Fastly host, so both origins have to be allowed.
    pasteURL: {
      allowList: [
        { protocol: 'https', hostname: 'picsum.photos' },
        { protocol: 'https', hostname: 'fastly.picsum.photos' },
        { protocol: 'https', hostname: 'images.unsplash.com' },
      ],
    },
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'caption',
      type: 'textarea',
    },
    {
      type: 'collapsible',
      label: 'Licensing & attribution',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'creditText',
          type: 'text',
        },
        {
          name: 'creator',
          type: 'text',
        },
        {
          name: 'license',
          type: 'text',
        },
        {
          name: 'copyrightNotice',
          type: 'text',
        },
        {
          name: 'acquireLicensePage',
          type: 'text',
        },
      ],
    },
  ],
};
