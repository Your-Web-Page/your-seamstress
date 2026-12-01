/** Site-owned collections that are not one of core's five fixed sections. */
import type { SiteCollectionDefinition } from '@your-web-page/yourweb-core';

/**
 * Press mentions are their own public group with their own admin section,
 * path and publishing defaults. The generic composer and publisher handle the
 * social destinations; this definition supplies only the domain fields.
 */
export const PRESS = {
  slug: 'press',
  label: 'Press',
  singularLabel: 'Press mention',
  path: '/press',
  fields: [
    {
      name: 'outlet',
      type: 'text',
      required: true,
      admin: { description: 'Publication or outlet that featured the studio.' },
    },
    {
      name: 'publishedOn',
      type: 'date',
      admin: { description: 'Date the mention appeared, when known.' },
    },
    {
      name: 'externalUrl',
      type: 'text',
      admin: {
        description:
          'Optional public link to the original article. Leave empty when there is no online copy.',
      },
    },
  ],
  publishing: {
    placements: {
      'facebook-feed': { enabled: true },
      'instagram-feed': { enabled: true },
      'google-updates': { enabled: true },
      'linkedin-feed': { enabled: true },
    },
  },
} satisfies SiteCollectionDefinition;
