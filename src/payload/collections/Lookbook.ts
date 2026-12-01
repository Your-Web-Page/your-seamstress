/**
 * Site-owned test collection.
 *
 * Core supplies the standard schema; this collection lives only in
 * your-seamstress so we can verify that a site can add collections without
 * touching the shared package. It has no public route yet — it is a schema
 * and admin test.
 */
import type { CollectionConfig } from 'payload';
import { adminOnly } from '@your-web-page/yourweb-core/payload/access';

export const Lookbook: CollectionConfig = {
  slug: 'lookbook',
  labels: { singular: 'Lookbook piece', plural: 'Lookbook' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'stitchedFor', 'featured', 'updatedAt'],
    description:
      'Site-owned collection used to test adding schema outside @your-web-page/yourweb-core.',
  },
  // Editor-only: this test collection has no public route, so its API stays
  // closed until a real site deliberately exposes it.
  access: adminOnly,
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: {
        // Custom cell from this project: it only renders if Payload generated
        // an import map entry for the site path below.
        components: {
          Cell: '@/payload/components/admin/LookbookTitleCell#LookbookTitleCell',
        },
      },
    },
    {
      name: 'stitchedFor',
      type: 'text',
      label: 'Stitched for',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'caption',
      type: 'textarea',
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
  ],
};
