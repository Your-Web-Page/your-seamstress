import type { CollectionConfig } from 'payload';
import { cmsMediaCacheHooks } from '../../lib/cms-cache';

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['alt', 'filename', 'mimeType', 'updatedAt'],
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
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
};
