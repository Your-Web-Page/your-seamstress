# Site-owned collections

The core package now supplies the reusable **site collection** foundation. This
site intentionally has no active site collection at the moment: the Locations
demo used to prove the API was removed together with its `/locations` routes,
read helper, sitemap additions, and tests. The underlying functionality remains
in `@your-web-page/yourweb-core`.

This guide is the site-side recipe for adding a collection when you need one.

## What core gives you

Pass a definition to `createPayloadConfig` through `siteCollections`; core
generates the Payload collection and wires the common behavior:

- public read, authenticated admin writes;
- its own Payload admin group;
- `entry` fields: title, summary, image, body, sort order, publishing overrides, slug;
- `minimal` fields: title and slug;
- automatic slugs;
- SEO fields and `/{path}/{slug}` canonical URLs;
- redirect tracking;
- reserved Pages paths and Settings section slugs;
- duplicate slug/path validation at startup;
- a startup warning when an existing Page is shadowed.

Read the core repository's `docs/site-collections.md` for the complete API
reference.

## Add a collection here

1. Create one definition. Keep it in `src/lib/` so routes and sitemap code share
   the same path and labels. For example, a Galleries definition:

   ```ts
   // src/lib/site-collections.ts
   import type { SiteCollectionDefinition } from '@your-web-page/yourweb-core';

   export const GALLERIES_PATH = '/galleries';

   export const GALLERIES = {
     slug: 'galleries',
     path: GALLERIES_PATH,
     label: 'Galleries',
     singularLabel: 'Gallery',
     fields: [
       {
         name: 'summary',
         type: 'textarea',
         required: true,
       },
     ],
   } satisfies SiteCollectionDefinition;
   ```

   The `entry` fields are added automatically. Only add the fields that are
   specific to this collection.

2. Register it in `src/payload.config.ts`:

   ```ts
   import { GALLERIES } from '@/lib/site-collections';

   // inside defineSite({...})
   siteCollections: [GALLERIES],
   ```

   Do not also put the generated collection in `collections`; `siteCollections`
   owns it. `collections` is for schema that is not a public site collection,
   such as the existing Lookbook.

3. Add a read module using core's read layer:

   ```ts
   import { cache } from 'react';
   import {
     getSiteCollectionDocument,
     getSiteCollectionDocuments,
   } from '@your-web-page/yourweb-core/lib/cms/site-collections';

   export interface Gallery {
     id: string;
     title: string;
     slug: string;
     summary: string;
   }

   export const getGalleries = cache(async (): Promise<Gallery[]> => {
     const docs = await getSiteCollectionDocuments({
       collection: 'galleries',
       pagination: false,
       sort: 'sortOrder',
     });
     return docs.map(toGallery);
   });

   export const getGalleryBySlug = cache(async (slug: string) => {
     const doc = await getSiteCollectionDocument('galleries', slug);
     return doc ? toGallery(doc) : undefined;
   });
   ```

   `getSiteCollectionDocuments` owns the Payload query, access check, macro
   resolution, and the collection-slug type boundary. Keep the mapping to the
   site's display shape in this module, not in page components.

4. Add the public routes. The route folder must match the definition `path`:

   - `src/app/(frontend)/galleries/page.tsx` — listing.
   - `src/app/(frontend)/galleries/[slug]/page.tsx` — detail.

   Use `export const dynamic = 'force-dynamic'` while the collection is
   editor-managed. A detail page should call `notFound()` when the slug is
   missing and use the document's SEO fields for metadata when present.

5. Add the collection to the public sitemap if it is public. The root sitemap
   is a site file; core does not own site routes or sitemap presentation. Add
   the index and detail URLs in `src/app/(frontend)/sitemap.ts`, and optionally
   the HTML `/sitemap` page.

6. Add a Navigation or Footer link in the admin when the collection should be
   visible in the header or footer. It is not inserted automatically.

## Adding a collection with different fields

Use `defaults: 'minimal'` when the entry fields are a poor fit:

```ts
{
  slug: 'press',
  path: '/press',
  label: 'Press',
  singularLabel: 'Press item',
  defaults: 'minimal',
  fields: [
    { name: 'outlet', type: 'text', required: true },
    { name: 'publishedOn', type: 'date' },
  ],
}
```

A supplied field replaces a default with the same name. For example, a custom
`summary` field can be required or use a different type. The generated `slug`
field is always appended unless the definition supplies its own `slug` field.

## Important constraints

- The definition `path` is a route contract. Changing `/galleries` in the
  definition without moving the route folder leaves canonical URLs and sitemap
  entries pointing at a route that does not exist.
- `path` must not collide with a core route (`/services`, `/posts`, `/admin`,
  `/api`, etc.) or another site collection. Core rejects that at startup.
- A Pages document saved before the collection was added can still shadow the
  route. Core logs a warning at boot; rename the Page in the admin if it does.
- Site collections do **not** get a Settings → Sections toggle, a section
  landing-page global, RSS, search indexing, cache-tag invalidation, or an
  automatic navigation link.
- The read helper resolves macros but does not add a cache tag. A dynamic route
  is the simplest correct default; if you add caching, invalidate it on writes
  yourself.

## Removing a collection

1. Remove its definition from `siteCollections`.
2. Delete its read module and route folder.
3. Remove its sitemap and navigation entries.
4. Remove any focused tests.
5. Re-run the checks below.

## Verification

```bash
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/tsx --import ./test/setup.ts --test test/*.test.ts
./node_modules/.bin/eslint .
./node_modules/.bin/next build
```

Then request the index, a valid detail, a missing detail (404), and
`/sitemap.xml` from `http://127.0.0.1:3001`.

## Current state

The earlier Locations demo is removed. There is no `/locations` route, no
`SITE_COLLECTIONS` registration, and no Locations sitemap entry. Re-add a
definition using the steps above when the site needs a public collection.
