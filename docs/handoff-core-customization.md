# Handoff: fully configurable core (ready for the 0.15.0 release)

**Status: fixed and verified locally; uncommitted and unreleased.** Core and
site typecheck, lint, test and build clean against the new core, and the built
site serves the branded routes. Production still runs core `0.14.8` and site
`b274ea1` until the release in §9. The site's `package.json` still pins
`0.14.8`; move it to `0.15.0` with the release.

Written 2026-12-02 for the next chat. Read this whole file before touching
`your-web-core`.

## 1. The request

> "I want the core to be fully customizable. I don't want anything hard-coded
> inside. I want it to handle macros, I want it to handle the packages, I want it
> to handle generation."

This followed a discussion about `your-seamstress/src/payload.config.ts`:

```ts
admin: {
  importMap: {
    baseDir: path.resolve(dirname),
    importMapFile: path.resolve(dirname, 'app/(core)/(payload)/admin/importMap.js'),
  },
}
```

The site should not have to declare where its admin import map lives, and core
should not ship a built-in content model. The agreed interpretation:

1. **No hardcoded content identity in core.** Core ships no default groups,
   section keys, route defaults, landing-page global slugs or section labels.
   Everything comes from what the site passes to `defineSite`.
2. **Core handles macros.** Macro fields, validation and resolution stay
   core-owned and must remain independent of any fixed section names.
3. **Core handles the packages.** Admin component import specifiers must be
   derived from the package core is actually installed as, not a repeated
   literal.
4. **Core handles generation.** Core locates and configures the admin import map
   (so `importMapFile` disappears from site config). Generation itself remains
   Payload's own `payload generate:importmap` command; core is what makes that
   command resolve the right file in a nested route-group layout. If the bar is
   a core-owned generation entry point, that is still to build (see §8).

### Start here (five lines)

1. The §7 code bugs and fixtures are fixed; core and the site pass every
   local check (§2). Nothing is committed, released or deployed.
2. Publish core `0.15.0` (GitHub Packages auth), then point the site at it
   and run a clean install.
3. Re-run every check in §9 against the installed 0.15.0 packages.
4. Deploy production only after those checks pass.
5. Decide the remaining scope questions in §8 before calling the core
   "fully customizable".

## 2. Where things stand (read this first)

| Item | State |
| --- | --- |
| `your-web-core` HEAD | `00e397b chore: release packages [skip ci]` (core 0.14.8) |
| `your-web-core` working tree | uncommitted; §7 fixes, new tests, changeset |
| Core typecheck | **passes** (`tsc --noEmit`) |
| Core test suite | **167 tests pass**; the 17 failures in §7 are fixed |
| Core build | **passes** (`pnpm build`) |
| Site checks | **172 tests pass**, `tsc`, ESLint and `next build` pass |
| Site routes | `next start` serves the branded pages, 404s and feeds (§9) |
| Site's installed core | hand-swapped local 0.15.0 build; `pnpm install` reverts it to 0.14.8 |
| `your-seamstress` HEAD | `b274ea1 Keep the landing-page admin group names in the site` (production) |
| `your-seamstress` working tree | migrated to the 0.15 API (uncommitted) + this doc untracked |
| Release / deploy | **none**. No version bump, no registry publish, no deploy. |
| Production | `https://yourseamstress.ca`, `x-app-commit: b274ea1`, core 0.14.8 |

`your-web-page/` is the old legacy repo and is unrelated to this work; it has a
stale uncommitted `CHANGELOG.md` edit, leave it alone.

The changes are a deliberate **breaking** core change. The next release should
be `0.15.0`, not a patch.

## 3. Prior context (already shipped, do not redo)

- Site content schema was moved out of core into the site:
  `your-seamstress/src/collections/{Pages,Services,Projects,Posts,Faqs,Testimonials}.ts`,
  `src/collections/posts/{editor,hooks}.ts`, `src/globals/SectionPages.ts`.
- Core requires `page` and `groupCollection` in `defineSite`; there is no
  fallback content schema.
- Macros were finished and shipped in core `0.14.8`: token validation blocks
  unknown macros on save, `macroField` is the single interceptor, the slash
  picker/caret works, the macro block merges into an existing lexical
  `BlocksFeature` instead of adding a second one, and cache tags follow custom
  groups.
- Production routes are branded and must stay that way:
  `/from-the-shop`, `/threads`, `/services`, `/kind-words`, `/faqs` return 200;
  legacy `/projects`, `/posts`, `/testimonials`, `/faq` return 404.
- Full prior state lives in git history: core `c3bc9d3`..`00e397b`, site
  `b274ea1`.

## 4. What changed in core (file by file)

All paths below are under `your-web-core/packages/core/`.

### `src/payload/site-runtime.ts`

- **Deleted `DEFAULT_GROUPS`** and the default-five-group runtime. The runtime
  now starts as `{ pageSlug: '', groups: [] }` (`emptyRuntime`).
- `configureSiteRuntime` maps exactly the groups it is given (`options.groups ??
  []`). `resetSiteRuntime()` returns to the empty runtime.
- `GroupCollectionDefinition` gained `feed?: boolean`; `SiteGroup` gained:
  - `detail: boolean` — the child collection renders a page per entry.
  - `feed: boolean` — this group drives the news sitemap/RSS discovery entry.
- Configuration throws if more than one group sets `feed: true`.
- Added `relatedCollectionsFor(group)`: walks the group collection's fields
  (`relationship`/`upload`, nested `fields`/`tabs`/`blocks`, depth 4) and
  returns the collection slugs it references, excluding `media`, `users`,
  `form-uploads`, the page collection and the declared group collections. This
  replaces the old hardcoded taxonomy map.
- Added `getSiteFeedGroup()`.
- **Known bug:** `hasDetailPages` calls `collection.fields.some(...)` without a
  guard, so `configureSiteRuntime` throws when a test passes `collection: {}`.
  It also only checks for a field literally named `slug`; `groupChildContract`
  adds that slug when the raw collection has a `title`, so the current
  inference disagrees with the contract. Fix both (see §7).

### `src/routing/content-routes.ts`

- **Deleted `CONTENT_SECTION_KEYS`, `SECTION_PAGE_GLOBALS` and
  `DEFAULT_CONTENT_ROUTES`.** There are no exported hardcoded section maps any
  more.
- `ContentSectionKey` is now `string`; `ContentRoutes` is an open
  `Record<string, ContentSectionRoute>`.
- Added `contentSectionKeys()` (declaration order from the runtime),
  `feedGroup()` and `feedRoute(routes)`.
- `groupDefaults(key)` now throws a clear error if the site did not declare the
  group, instead of consulting a built-in map.
- `contentRoutes` / `contentRoutesWithDefaults` loop over the declared groups
  only. With an empty runtime they return `{}` (they do **not** throw). The
  legacy `postsEnabled` fallback was removed from both.
- `reservedSectionSlugs` derives default reservations from the declared groups.
- `newsSitemapPath(routes)` now returns `string | undefined`, based on the feed
  group, instead of always assuming `routes.posts`.
- Validation messages no longer name Projects/Posts/etc.

### `src/config.ts`

- Removed the `DEFAULT_CONTENT_ROUTES` import.
- `coreAdmin({ admin: withAdminImportMap(site.admin), ... })`: the site's
  import-map settings are now filled in automatically.
- Added `CARD_GRID_CONTENT_SOURCES` and a `rebaseDeclaredSchemas` pass, ordered
  last with `order: Number.MAX_SAFE_INTEGER` so every site plugin (including
  ordered schema plugins) has run. It trims the shared page-layout card grid and
  the link fields to the declared content collections, prunes a collection
  dropped by `extendCollections` or a schema plugin out of every relationship
  field (including plugin-generated ones such as redirects/search), and drops
  only core's known content-pack names — a site's own options and relationships
  stay untouched.

### `src/site.ts`

- `SiteDefinition.admin` is now **optional** (core supplies the auth collection,
  sidebar helpers, timezones, live preview and import map).
- `SiteDefinition.mcp` gained `collections` and `globals` description overrides
  so site-specific copy no longer has to live in core.

### `src/payload/import-map.ts` (new file)

- `findAdminImportMap(rootDir?)`: breadth-first scan of `<root>/app` and
  `<root>/src/app`, max depth 6, skipping `node_modules`, `.next`, `.git`,
  `dist`, `build`. It finds the first `importMap.js` and ranks
  `**/(payload)/admin/importMap.js` first.
- `withAdminImportMap(admin, rootDir?)`: merges the site's explicit
  `admin.importMap` over core defaults. `baseDir` defaults to the project root;
  `importMapFile` is set only when a file was found.
- `hasAdminImportMap(rootDir?)`.
- Exported from `src/index.ts`.
- This is what removes `importMapFile` from `your-seamstress/src/payload.config.ts`
  once the site drops that block. Payload's generator reads the same resolved
  config, so `payload generate:importmap` writes to the discovered file.

### `src/payload/components/paths.ts`

- The package name is resolved from core's own `package.json` with
  `createRequire(import.meta.url)` (`../../../package.json` from
  `src/payload/components/paths.ts` **and** from `dist/payload/components/paths.js`),
  falling back to `@your-web-page/yourweb-core` when the manifest cannot be
  read (bundled configs/tests).
- A `component(subpath, exportName)` helper builds every specifier, so a fork
  or rename does not silently generate broken admin imports.

### `src/payload/components/admin/SectionsNavVisibility.tsx`

- Rewritten to take `groups` as **client props**:
  `{ key, label, collectionSlug, pageSlug, related[] }`.
- It builds admin hrefs, nav-group selectors and dashboard card ids from those
  props and reads only `/api/globals/settings` for `enabled`/`label`.
- The old hardcoded `SECTION_COLLECTION_HREFS`, `SECTION_GROUP_ANCHORS` and
  `faqs`/`testimonials` special cases are gone.

### `src/payload/site-defaults.ts`

- `coreAdmin` accepts `admin?: SiteAdminConfig`, destructures `site.admin ?? {}`
  and no longer reads `site.admin.meta` after the rest spread.
- Injects `clientProps.groups` into the `sectionsNavVisibility` entry of
  `afterNavLinks` (the entry becomes an object `{ path, clientProps }` instead
  of a bare string).
- `CoreMcpOptions` gained `collections`/`globals` overrides.

### `src/payload/plugins/mcp.ts`

- Collection/global descriptions for the site's content are generated from the
  runtime groups:
  - `<collectionSlug>`: one public page per entry vs. landing-page-only, with
    the Settings path named.
  - `<pageSlug>`: landing-page description naming the group label.
- The Settings description lists the declared group labels instead of
  "Projects, Posts, Services, Testimonials and FAQs".
- `options.collections` / `options.globals` override the generated copy.
- Still hardcoded here (see §8): the `contentIndex` resource title
  ("Index of pages, Posts, and Projects") and its description.

### `src/lib/site/section-flags.ts`

- Dynamic map keyed by `contentSectionKeys()`, no default section list.
- Removed `isPostsSectionEnabled`; `isSectionEnabled(key)` defaults to `true`
  when the Settings value is missing.
- Legacy `postsEnabled` handling removed.

### `src/lib/site/section-migrations.ts`

- Uses `contentSectionKeys()` and `groupDefaults()` instead of the hardcoded
  defaults. The legacy `postsEnabled` fallback is gone.

### `src/lib/cms/macros.ts`

- Default routes are `contentRoutesWithDefaults(null)` (declared defaults), no
  `DEFAULT_CONTENT_ROUTES`.
- `internalMacroPath` uses `group.detail` instead of
  `key === 'faqs' || key === 'testimonials'`.
- Caveat: that default expression runs **at call time**, not module load, so a
  macro read that happens after `configureSiteRuntime` sees the declared
  routes. Only calls made before configuration get `{}`.

### `src/lib/preview/live-preview.ts`

- Same two changes: declared defaults when no Payload instance is available,
  and `group.detail` instead of the faqs/testimonials check.

### `src/cache/cms-cache.ts`

- `documentPaths` returns no detail URL for `!group.detail`.
- Deleted `TAXONOMY_GROUP`; taxonomy tags (`collection-<group collection>`) and
  listing paths are derived from `relatedCollectionsFor(group)`.
- News sitemap path is added only when `newsSitemapPath(routes)` returns one.
- Still hardcoded here: `COLLECTION_BLOCK_SOURCES` (services/projects/posts/…)
  and the `slug === 'testimonials'` block-layout special case (§8).

### `src/lib/http/routes/search.ts`

- Uses `contentSectionKeys()`; the default `collection` is the feed group, else
  the first declared group.
- **Still hardcoded:** the `collection === 'posts'` fast path, `post-categories`
  lookup and the `relationTo === 'projects'` type mapping (§8).

### `src/lib/seo/llms.ts` and `src/lib/seo/sitemap.ts`

- Section keys come from `contentSectionKeys()`; the news/RSS block and the
  "daily" landing priority come from `feedGroup()` / `feedRoute(routes)`.
- The services/projects/posts blocks are guarded so a missing route does not
  throw **while building paths**. That guard is not enough at the data layer:
  these files still call `getCmsServices()`, `getCmsProjects()` and
  `getCmsPosts()` unconditionally, and those readers query the fixed
  `services`/`projects`/`posts` collections with no try/catch. A site without
  those collections still fails while building `llms.txt`/the sitemap.
- **Still hardcoded:** those typed readers and the section-specific copy (§8).

### Tests changed so far

- `test/cache-policy.test.ts`: configures a fixture runtime (five groups, Posts
  as `feed: true`, FAQs default slug `faq`), builds `routes` with
  `contentRoutesWithDefaults(null)`, derives section globals from the runtime,
  and restores the base runtime after the custom-group test.
- `test/core.test.ts`: declares a three-group runtime before asserting route
  paths.
- `test/fixtures/Posts.ts`: `isSectionEnabled('posts')` instead of the removed
  `isPostsSectionEnabled`.
- `test/fixtures/SectionPages.ts`: admin group label comes from
  `getSiteGroup(section)?.label ?? section`.

## 5. API changes that will break consumers

1. `DEFAULT_GROUPS`, `DEFAULT_CONTENT_ROUTES`, `SECTION_PAGE_GLOBALS` and
   `CONTENT_SECTION_KEYS` are no longer exported.
2. `SiteDefinition.groupCollection` is still required, but an empty array now
   genuinely means "no sections" instead of falling back to five built-ins.
3. `SiteGroup` gained required `detail` and `feed` fields; anything constructing
   a `SiteGroup` by hand must add them.
4. `newsSitemapPath` returns `string | undefined`.
5. `isPostsSectionEnabled` is gone; use `isSectionEnabled(key)`.
6. `SiteDefinition.admin` is optional.
7. `coreAdmin`'s `afterNavLinks` now contains an object for
   `sectionsNavVisibility` (`{ path, clientProps }`), not a bare string.
8. Settings no longer reads the legacy `postsEnabled` switch. **Assumption to
   verify** before release: the production Settings document already has
   per-section `contentRoutes` (it should, since Settings has been generated
   since the schema move). Check the production DB or a draft fetch before
   dropping the fallback permanently.
9. Import map: `admin.importMap` can be omitted; explicit site values still win.
10. Core `README.md` no longer shows `admin.importMap: { baseDir }`; its
    examples leave `admin` optional because core discovers the import map.

## 6. Site migration requirements (done)

**This migration is applied in the working tree.** The notes below remain the
reference for what changed and why.

Core 0.15.0 removes five exports (`DEFAULT_GROUPS`, `DEFAULT_CONTENT_ROUTES`,
`SECTION_PAGE_GLOBALS`, `CONTENT_SECTION_KEYS`, `isPostsSectionEnabled`). The
site imports **three** of them in **six files** (four source files, two tests).
Releasing without these edits leaves the site typecheck/test run red.
(`SECTION_PAGE_GLOBALS` in `src/globals/SectionPages.ts` is the site's own map,
not core's removed export.)

### Source files

**`src/payload.config.ts`**

- Delete the `admin.importMap` block; core discovers
  `src/app/(core)/(payload)/admin/importMap.js`.
- Remove the now-unused `path`, `fileURLToPath` and `dirname` imports/variable
  (ESLint will flag them). `path`/`fileURLToPath` were only there for
  `dirname`, and `dirname` was only used by `importMap`.
- Add `feed: true` to the Posts ("Threads") group in `groupCollection`.
  Without it, core generates no news sitemap path for cache invalidation or
  `llms.txt`, and the site's robots entry loses its news sitemap. Core's
  `newsSitemapPath` does not create the XML route; the site's
  `/sitemaps/[section]/news` handler still serves it.
- The site's rich MCP descriptions were replaced by core's generic text; pass
  them back through `mcp.collections` / `mcp.globals` if they should be kept.
- Add a generation script to `package.json`:
  `"generate:importmap": "payload generate:importmap"`. It reads the
  core-resolved config and writes the discovered file. Keep the committed
  `importMap.js` as the build input (the admin layout imports it statically);
  generation is a development step.

**`src/app/robots.ts`**

- Replace the `CONTENT_SECTION_KEYS` import with `contentSectionKeys` and
  `feedRoute` (keep `sectionSitemapPath`, `newsSitemapPath`).
- Loop `contentSectionKeys()`.
- `const news = newsSitemapPath(routes);` and add it only when it is a string.
  Today the template would emit a literal `undefined` URL if the feed group is
  missing.
- Prefer `feedRoute(routes)` over `routes.posts` for the news entry.

**`src/components/content/SitemapLinks.tsx`**

- Replace `CONTENT_SECTION_KEYS` with `contentSectionKeys()`.
- `newsSitemapPath(routes)` is now `string | undefined`; guard it before
  passing it to `TextLink` (whose `href` is a required string).
- `ContentRoutes` is an index signature, so `routes.services`,
  `routes.projects` and `routes.posts` are typed non-optional — TypeScript will
  **not** flag a missing group. Guard at runtime (`routes.services?.enabled`)
  and fall back before reading `.label`.

**`src/content/seed/pages.ts`**

- Drop the `CONTENT_SECTION_KEYS` import. The site already has
  `SECTION_PAGE_GLOBALS` locally; iterate
  `Object.keys(SECTION_PAGE_GLOBALS) as Array<keyof typeof SECTION_PAGE_GLOBALS>`
  so indexing `SECTION_PAGE_BLUEPRINTS` still typechecks.
- `src/content/seed/verify.ts` already uses the local map; no change.

**`src/collections/Posts.ts`**

- Replace `isPostsSectionEnabled` with `isSectionEnabled` and call
  `isSectionEnabled('posts')` in the three access rules.

### Site tests

The site test runner loads `test/setup.ts` first (`--import ./test/setup.ts`),
and the core runtime is now empty until configured. Without a setup call, four
more test files break beyond the two import failures:

- `test/seo.test.ts` — `livePreviewUrl` sees no page slug, so `/preview/contact`
  becomes `/preview` and the section previews lose their slugs.
- `test/site-core.test.ts` — its module-level `contentRoutes({...})` returns
  `{}`.
- `test/macros.test.ts` — internal page/post macro targets stop resolving
  (`/posts/hem-guide`).
- `test/mcp-plugin.test.ts` — module-level `createMcpPlugin` generates no
  section globals.

Changes:

- **`test/setup.ts`** — call `configureSiteRuntime` once, before any test module
  loads, with exactly this fixture (generic slugs and natural labels are
  deliberate; the other site tests assert them):

  ```ts
  configureSiteRuntime({
    pageSlug: 'pages',
    page: { slug: 'pages', fields: [{ name: 'slug', type: 'text' }] } as never,
    groups: [
      {
        key: 'projects',
        label: 'Projects',
        singularLabel: 'Project',
        pluralLabel: 'Projects',
        slug: 'projects',
        page: { slug: 'projects-page', fields: [] } as never,
        collection: { slug: 'projects', fields: [{ name: 'slug', type: 'text' }] } as never,
      },
      {
        key: 'posts',
        label: 'Posts',
        singularLabel: 'Post',
        pluralLabel: 'Posts',
        slug: 'posts',
        feed: true,
        page: { slug: 'posts-page', fields: [] } as never,
        collection: { slug: 'posts', fields: [{ name: 'slug', type: 'text' }] } as never,
      },
      {
        key: 'services',
        label: 'Services',
        singularLabel: 'Service',
        pluralLabel: 'Services',
        slug: 'services',
        page: { slug: 'services-page', fields: [] } as never,
        collection: { slug: 'services', fields: [{ name: 'slug', type: 'text' }] } as never,
      },
      {
        key: 'testimonials',
        label: 'Testimonials',
        singularLabel: 'Testimonial',
        pluralLabel: 'Testimonials',
        slug: 'testimonials',
        page: { slug: 'testimonials-page', fields: [] } as never,
        collection: { slug: 'testimonials', fields: [{ name: 'slug', type: 'text' }] } as never,
      },
      {
        key: 'faqs',
        label: 'FAQs',
        singularLabel: 'FAQ',
        pluralLabel: 'FAQs',
        slug: 'faq',
        page: { slug: 'faqs-page', fields: [] } as never,
        collection: { slug: 'faqs', fields: [{ name: 'slug', type: 'text' }] } as never,
      },
    ],
  });
  ```

  The page-global slugs are required by `test/mcp-plugin.test.ts`
  (`projects-page`, `posts-page`, `services-page`, `testimonials-page`,
  `faqs-page`) and the labels by `test/content-routes.test.ts`. This is a test
  fixture, not the production site definition.
- **`test/content-routes.test.ts`** — replace the `CONTENT_SECTION_KEYS` /
  `DEFAULT_CONTENT_ROUTES` imports. Assert `contentRoutesWithDefaults(null)` and
  `contentRoutesWithDefaults({})` against this **literal** object (not one built
  from the fixture, which would assert the fixture against itself):

  ```ts
  const expectedDefaults = {
    projects: { enabled: true, label: 'Projects', singularLabel: 'Project', pluralLabel: 'Projects', slug: 'projects' },
    posts: { enabled: true, label: 'Posts', singularLabel: 'Post', pluralLabel: 'Posts', slug: 'posts' },
    services: { enabled: true, label: 'Services', singularLabel: 'Service', pluralLabel: 'Services', slug: 'services' },
    testimonials: { enabled: true, label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
    faqs: { enabled: true, label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
  };
  ```

  Loop `contentSectionKeys()`. Delete the legacy `postsEnabled` test (lines
  ~165–192): that switch is intentionally no longer read. Keep
  `validateSectionSlug` tests but use the literal `faq` slug instead of
  `DEFAULT_CONTENT_ROUTES.faqs.slug`.
- **`test/core-package.test.ts`** — replace the `DEFAULT_CONTENT_ROUTES` import.
  Either import the fixture routes helper or assert against an explicit
  `{ projects: { slug: 'projects', ... } }` object.

### Release ordering

The site is already migrated (§6); core and the site pass every local check.
Publishing 0.15.0 still has to happen before the site can install it.

## 7. Test failures found (17) and their fixes

**All 17 are fixed; the suite is 167/167 green.** The causes below are kept as
the record of what was wrong.

Command:

```bash
cd your-web-core/packages/core
node node_modules/typescript/bin/tsc --noEmit        # passes
node node_modules/tsx/dist/cli.mjs --test test/*.test.ts
```

Failing tests:

```
✖ post-category edits clear populated Posts and the Posts landing page
✖ project-type edits clear populated Projects
✖ testimonial-source edits clear populated testimonials
✖ FAQ-category edits clear populated FAQ groups
✖ macro invalidation includes custom group landing pages configured after import
✖ coreAdmin derives the title suffix from the site brand and keeps overrides
✖ coreAdmin keeps shared sidebar components unique and supports opting out
✖ the default link field targets core pages and sections
✖ page slugs reserve existing public routes and reject nested paths
✖ resolveLink handles page, service, project, Post and section links
✖ resolveLink uses configured section slugs and custom labels
✖ resolveLink rejects disabled, malformed and unknown relationships
✖ resolveLink drops links into a section that Settings disabled
✖ nested navigation links resolve from the item group
✖ navigation section labels follow the Settings label
✖ verifyPayloadSeed checks both the search index and section layouts
✖ a declared group generates Settings, routes and reserved slugs
```

Grouped causes and fixes:

**A. Tests rely on the old default runtime (most of the list).**
`test/routing.test.ts`, `test/link-field.test.ts`, `test/payload-config.test.ts`
(page-slug test) and `test/seed-status.test.ts` run without a
`configureSiteRuntime` call. The failure mode is **silent empty routes**, not a
throw:
- `contentRoutes()` / `contentRoutesWithDefaults()` loop zero groups and return
  `{}`.
- `resolveLink` then returns `null` for `projects`/`posts` (hence the "actual:
  null" assertions).
- Page-slug validation reserves no section paths.
- `verifyPayloadSeed` sees `pageSlug: ''` and no groups.
- Helpers that call `sectionPath`/`groupDefaults` explicitly do throw, but that
  is not what routing/link tests hit.

Fix: add a shared `test/fixtures/site.ts` helper that declares the same fixture
site once (`pages` as page; the five groups with slugs `projects`, `posts`,
`services`, `testimonials`, `faq`; Posts `feed: true`) and call it at module top
or in a `before` hook in each file. Do **not** reintroduce runtime defaults.

**B. `coreAdmin` shape assertions.**
`test/config.test.ts` deep-equals `afterNavLinks` against string paths. The
section-visibility entry is now `{ path, clientProps }`.
Fix: compare by path, e.g.
`afterNavLinks.map((component) => typeof component === 'string' ? component : component.path)`,
and assert the `clientProps.groups` contents once.

**C. Taxonomy cache tags.**
The cache-policy fixture collections are declared as
`{ slug, fields: [{ name: 'slug', type: 'text' }] }`, so
`relatedCollectionsFor()` finds no taxonomies and the
`collection-posts`/`collection-projects`/`collection-testimonials`/`collection-faqs`
tags are missing.
Fix: give the fixture collections the relationship fields the real schemas have
(`post-categories`, `project-types`, `testimonial-sources`, `faq-categories`).

**D. Custom-group runtime crash.**
`test/cache-policy.test.ts` ("macro invalidation includes custom group landing
pages") passes `collection: {}`. `hasDetailPages` throws on the missing `fields`.
Fix in code: make `hasDetailPages` tolerant of a missing fields array and infer
detail from `slug **or** title`, mirroring `groupChildContract`.

**E. Press group loses its detail path.**
`test/site-generation.test.ts` configures `Press` (title only, no slug) directly
and expects `/updates/hello`. `detail` is inferred false, so no detail path.
Same fix as D (infer `slug || title`), or configure
`groupChildContract(Press)` in the test.

Re-run the full suite after D/E; several failures cascade from the empty
runtime and should clear together.

## 8. Remaining hardcoding inventory (still open)

These are the places that still name content sections. Fix them only if the
"zero literals" bar is intended; the config layer itself is already
declaration-driven. The correctness fixes since this list was written: link
resolution uses `group.detail`, macro cache tags derive from the declared groups
and their taxonomies, and `llms.ts` / `sitemap.ts` / `organization.ts` only
query the typed content collections a site actually declared.
`createPayloadConfig` also rebases the shared page-layout card grid to the site's
declared groups, so a site without the content pack no longer fails Payload
config validation. The block model itself, `COLLECTION_BLOCK_SOURCES`, search
fast paths, the typed readers themselves and the option of moving core's content
pack into the site are still decisions.

- `src/payload/fields/pageLayout.ts:109-138` — `cardGrid` source select
  (`services`, `projects`, `posts`, `faqs`, `testimonials`, `process`,
  `custom`) and its relation fields. The field is still built at import time,
  but `config.ts` rebases it to the site's groups at config build, so the
  literals no longer leak into a site's schema. `:191` also has a
  `slug: 'posts'` block.
- `src/cache/cms-cache.ts:164-172` — `COLLECTION_BLOCK_SOURCES` map. `:293` —
  `slug === 'testimonials'` layout special case.
- `src/lib/routing/links.ts:258` — still checks
  `group.key === 'faqs' || group.key === 'testimonials'`; should use
  `!group.detail`.
- `src/lib/site/collection-labels.ts` — `CollectionLabelKey`, `NATURAL_LABELS`
  and `SECTION_BY_COLLECTION` still enumerate posts/projects/services/
  testimonials/faqs; derive them from the runtime groups instead.
- `src/lib/http/routes/search.ts:119` — `relationTo === 'projects'` type
  mapping. `:216-244` — posts/category fast path.
- `src/lib/seo/llms.ts` and `src/lib/seo/sitemap.ts` — typed
  services/projects/posts readers and copy (see §4).
- `src/lib/schema/organization.ts:58` — builds a services URL.
- `src/payload/plugins/mcp.ts` — `contentIndex` resource title/description.
- `src/payload/seed/lib/status.ts` — `getPayloadSeedStatus` still has fixed
  `services`, `projectTypes`, `projects`, `postCategories`, `posts`,
  `faqCategories`, `faqs`, `testimonials`, `pages` count keys.
- `src/payload/seed/*` and the typed read helpers
  (`lib/cms/{posts,projects,services,faqs,testimonials}.ts`) are content-typed
  by design; core still owns the read API for those collections.
- `coreCollections` still ships `ProjectTypes`, `PostCategories`,
  `TestimonialSources` and `FaqCategories`, which are content-type taxonomies.
- Core `README.md` import-map examples at lines ~28 and ~100.

- Generation entry point: decide whether core ships a `generate-importmap`
  bin/helper or only documents Payload's CLI (`payload generate:importmap`).
  Today core resolves the path and config; it does not run generation itself.

Decision still to make: whether core keeps those typed read helpers/taxonomies
as an optional content pack, or whether they also move to the site. Record the
answer before continuing the sweep.

## 9. Verification, release and deploy checklist

Core:

```bash
cd your-web-core/packages/core
node node_modules/typescript/bin/tsc --noEmit
node node_modules/tsx/dist/cli.mjs --test test/*.test.ts
pnpm build            # package-local script; run from packages/core
```

Release (from `your-web-core`): commit, push, watch `release.yml`; the next
version should be `0.15.0` because of the removed exports.

Site install (do not use `pnpm exec`):

```bash
TOKEN=$(gh auth token)
NPMRC="$HOME/.npmrc-codebuff-strip"
printf '@your-web-page:registry=https://npm.pkg.github.com\n//npm.pkg.github.com/:_authToken=%s\n' "$TOKEN" > "$NPMRC"
NPM_CONFIG_USERCONFIG="$NPMRC" pnpm add '@your-web-page/yourweb-core@0.15.0'
rm -f "$NPMRC"
```

Site checks:

```bash
cd your-seamstress
node node_modules/typescript/bin/tsc --noEmit
node node_modules/tsx/dist/cli.mjs --import ./test/setup.ts --test test/*.test.ts
node node_modules/eslint/bin/eslint.js .
rm -rf .next && node node_modules/next/dist/bin/next build
```

Then CI, the Docker seed/probe workflow, deploy, and the production checks:

- `https://yourseamstress.ca/from-the-shop`, `/threads`, `/services`,
  `/kind-words`, `/faqs` → 200
- `/projects`, `/posts`, `/testimonials`, `/faq` → 404
- `/sitemap.xml`, `/threads-sitemap.xml`, `/threads-news-sitemap.xml`,
  `/feed.xml`, `/llms.txt` → 200 with branded paths
- `x-app-commit` header equals the deployed site commit
- phone/email macros resolve on public pages
- admin `/admin` loads and the macro slash picker works (still visually
  unverified in an authenticated browser)

## 10. Gotchas

- The site's installed `node_modules/@your-web-page/yourweb-core/dist` is a
  hand-swapped build of this core, not the registry 0.14.8 package. A
  `pnpm install` (or a clean-checkout install) reverts it and breaks the
  migrated site until 0.15.0 is published. Backup of the 0.14.8 dist:
  `/tmp/core-dist-backup-0148`.
- Payload is `4.0.0-beta.10`. For Next.js its generator only probes
  `app/(payload)/admin` and `src/app/(payload)/admin` (it also has TanStack
  `_payload` probes, which do not apply here)
  (`node_modules/payload/dist/cli/commands/generateImportMap/utilities/resolveImportMapFilePath.js`).
  That is exactly why core scans the app tree.
- Core is ESM; `createRequire(import.meta.url)` is used only for reading core's
  own `package.json`. If a bundler rewrites `import.meta.url`, the literal
  fallback keeps the import map valid, but verify with a real site build.
- Runtime ordering matters: `configureSiteRuntime` must run before
  `createSettings`, `coreAdmin` and the plugin stack. `createPayloadConfig`
  already does this; `defineSite` also configures it at module load.
- Tests and any helper called before configuration see an empty runtime:
  `contentRoutes` return `{}`, `resolveLink` returns `null`. Never add a
  fallback to make a test pass; declare the fixture site instead.
- `contentRoutes` still throws when Settings has no `contentRoutes`;
  `contentRoutesWithDefaults` does not and is the one used during builds.
- `relatedCollectionsFor` can return link-field relationship targets too. Shared
  targets are excluded, but a group collection that links to another content
  collection would count it as "related".
- Windows: the shell is Git Bash; files are CRLF. `str_replace` was flaky in
  this session; `apply_patch` and small Python scripts worked. Never run a
  heredoc longer than a few lines; write a `.py`/`.ps1` file instead.
- Avoid interactive Docker commands; local Mongo seeding previously failed with
  `LockTimeout` (code 24) while CI's Docker seed passes.
- Do not commit or deploy this WIP until the core suite is green and the site
  migration in §6 has landed. Production must keep serving `b274ea1` until
  then.

## 11. Suggested order for the next chat

1. Publish core `0.15.0` (GitHub Packages auth), then update the site
   dependency and run a clean install (§9).
2. Re-run the §9 checks against the installed packages.
3. Deploy production only after those checks pass.
4. Answer the scope questions in §8, then update core `README.md`.
5. Update this doc's status banner after the release and deploy.
