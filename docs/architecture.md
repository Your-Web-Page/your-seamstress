# Architecture

Your Seamstress is one Next.js 16 App Router application with Payload 4 mounted
at `/admin` and `/api`, with site-owned APIs under `/api/core`. The public site,
admin, APIs, sitemaps and generated metadata all share one origin and one
deployment.

## Runtime shape

- Public pages are rendered from the optional catch-all route at
  `src/app/(frontend)/[[...slug]]/page.tsx`.
- Payload's admin and API routes live under `src/app/(core)/(payload)/`. The REST
  and GraphQL API share one `src/app/(core)/(payload)/api/[[...slug]]` binding.
- The site's custom APIs live under `src/app/(core)/api/core/[[...slug]]` and share
  one core dispatcher.
- XML and text endpoints (`/sitemap.xml`, `/feed.xml`, `/llms.txt`, robots and
  section sitemaps) are route handlers or Next metadata routes.
- Production is a standalone Next.js image. The image build reads CMS content to
  prerender public pages, then Dokploy runs it on port `3001`.

## Request routing

| Public URL | Implementation |
| --- | --- |
| `/` and ordinary pages | `(frontend)/[[...slug]]/page.tsx` via `resolvePageContent` |
| `/{section}` | Section landing-page global, using the slug in Settings |
| `/{section}/{slug}` | Service, project or Post detail page |
| `/preview/...` | Draft-mode preview route |
| `/sitemap.xml` | `src/app/(frontend)/sitemap.ts` |
| `/{section}-sitemap.xml` | Rewrite to `/sitemaps/[section]` |
| `/{posts}-news-sitemap.xml` | Rewrite to `/sitemaps/[section]/news` |
| `/feed.xml` | RSS route handler |
| `/llms.txt` | LLM summary route handler |
| `/robots.txt` | `src/app/robots.ts` |
| `/admin` | Payload admin |
| `/api/*` | Payload REST/GraphQL through `src/app/(core)/(payload)/api/[[...slug]]` |
| `/api/core/*` | Forms, search, draft and cache routes through one core dispatcher |

### Why the sitemap rewrites exist

Section and news sitemaps are named after the URLs configured in Settings, so
the public paths look like `/threads-sitemap.xml` and
`/threads-news-sitemap.xml`. The actual XML builders are shared handlers at
`/sitemaps/[section]` and `/sitemaps/[section]/news`.

The root `[[...slug]]` optional catch-all owns the frontend URL space. Adding a
parallel root dynamic route for sitemap filenames would conflict with that
catch-all, and moving sitemap handling into middleware would add a runtime hop
for every request. The two rewrites in `next.config.ts` are therefore the
smallest correct implementation. Do not remove them unless the public sitemap
URLs are intentionally changed to `/sitemaps/...` and every consumer, cache
path, `robots.txt` entry and test is updated with that change.

## CMS layers

The backend implementation is owned by `@your-web-page/yourweb-core`. Content
names and their macro storage are defined in
[content-names-and-macros.md](./content-names-and-macros.md); keep that contract
in sync when a new name surface is added. This repository keeps
the site's content schema (Pages, the five child collections and their landing
page globals), the branded admin components, the editorial MCP guide and the
Next route bindings. Core keeps the shared read layer, cache policy, seed engine,
API behavior and provider integrations.

`src/app/(core)/api/core/[[...slug]]/route.ts` is the only custom API file. It
delegates to `@your-web-page/yourweb-core/lib/http/api`, which owns the route table and calls
the handlers in `@your-web-page/yourweb-core/lib/http/routes`. Search, admin
session/document lookup, draft mode and cache invalidation are implemented and
tested in core. Payload's own REST and GraphQL traffic uses one separate
`src/app/(core)/(payload)/api/[[...slug]]` binding backed by
`@your-web-page/yourweb-core/payload/api`.

The legacy custom API aliases are intentionally not mounted. Outside
`/api/core/*`, `/api/*` is Payload-only; all site-owned APIs use `/api/core/*`.

- `src/payload.config.ts` supplies this site's page/content schema, brand,
  admin panel, database adapter, content pack and MCP copy. Core supplies the
  shared system collections and globals, plugin stack, upload variants, jobs,
  generated-types path and startup migrations through `createPayloadConfig`.
- `src/collections/*` and `src/globals/SectionPages.ts` define the site's editing
  schema; core applies the page/group contracts and generates Settings around
  the configs it is passed. The page layout (`src/payload/fields/pageLayout.ts`)
  and its field vocabulary are site-owned: core ships no blocks and does not
  know block or field names.
- `src/content/groups.ts` declares the landing-page/child-collection pairs. Each
  group lists the taxonomy collections its entries reference, for example
  `taxonomies: [ProjectTypes]`, in declared order; singular readers such as
  search labels and post categories use the first.
- `src/collections/taxonomies.ts` registers the site-owned taxonomies
  (`project-types`, `post-categories`, `testimonial-sources`, `faq-categories`)
  through `defineSite.collections`. Core ships no content collections, so it
  derives cache tags, search labels, admin labels, seed wiping and seed status
  from the declared taxonomies and their relationships.
- `src/payload-types.ts` is the site's generated Payload schema (`pnpm
  generate:types`), committed and imported by site code. Core no longer ships
  generated types; it writes them here through `coreTypescript()`.
- `@your-web-page/yourweb-core/lib/cms` is the public read layer. It maps Payload documents
  into the shapes used by pages and wraps published reads in tagged caching.
- `@your-web-page/yourweb-core/lib/site` contains cross-cutting settings: section visibility,
  labels, migrations and social-link parsing.
- `@your-web-page/yourweb-core/cache` owns the cache tags and revalidation plans.
- `@your-web-page/yourweb-core/payload/seed` contains the generic seed engine. This site's
  content pack lives in `src/content/seed` and is passed to the seed endpoint.
  It is never a runtime fallback for missing CMS content.
- The remaining admin TSX in `src/payload/components` is site-owned: the logo,
  nav icon and sidebar wordmark, plus the Site tools dashboard. The dashboard is
  built from Payload's admin components and replaces core's cards, because this
  site also hosts the live-editing switch, the content reseed and the cache
  clear there; `src/payload/site-globals.ts` rebinds those globals. The other
  shared controls (slug, HTML preview and default sidebar links) come from
  `@your-web-page/yourweb-core/payload/components`, so a new site does not copy
  them.
- `src/app/(core)/(payload)/custom.css` is deliberately site-owned. It overrides the
  Payload admin palette and canvas. The sibling `layout.tsx` stays here too:
  Next requires its server action to be compiled in the app, and the layout is
  what imports the stylesheet. The admin page, not-found page and API behavior
  themselves come from core.

Code should not read raw Payload collections from components. Add or extend a
`getCms*` helper in core so caching, draft handling and mapping stay in one
place.

## Settings-driven routes

`@your-web-page/yourweb-core/lib/routing/content-routes.ts` is the single source of truth for section
slugs, labels, visibility, detail paths, sitemap paths and section-to-document
resolution. Do not hardcode `/projects`, `/posts`, `/services`, `/testimonials`
or `/faq` in new code. Use `contentRoutes`, `sectionPath`,
`sectionSitemapPath` and `newsSitemapPath`.

A disabled section still exists in the CMS, but the public site must hide its
pages, links, feed entries, sitemap entries and search results. Pages return 404
when their owning section is disabled.

## Caching and invalidation

Public pages and metadata routes are prerendered and have no time-based TTL.
Published CMS reads use cache tags. Each collection and global has a tag such as
`collection-posts` or `global-settings`.

`@your-web-page/yourweb-core/lib/cache/cms-cache.ts` builds a revalidation plan for every write:

- the changed collection/global tag;
- the changed document's route and its previous route after a rename;
- listing and section landing pages;
- every page whose layout renders that collection;
- every section sitemap, news sitemap, the full sitemap, RSS, `llms.txt` and
  `robots.txt`.

Settings and macro changes clear every cache that can contain a resolved macro
or a Settings-owned section URL. Deletes also clear the root layout because a
delete can leave an old slug, listing entry or generated metadata behind.

Payload jobs run outside a Next.js request, where `revalidateTag` and
`revalidatePath` are unavailable. The cache module debounces those writes and
calls the authenticated `/api/core/revalidate-all` endpoint on the running server.

Cache invalidation is suppressed while `next build` prerenders and while Payload
runs its startup migrations. There is no server listening during the build, and
the build already ran the same idempotent migrations before generating the
route cache. A container boot therefore keeps the prerendered cache instead of
clearing it and trying to connect to port 3001. Real CMS edits after startup
still revalidate normally. The disposable CI seed runs inside the same
suppression, so seeding a throwaway database for the Docker smoke test does not
attempt to refresh a server that is not running either.

When adding a collection, global, public page source or metadata route, update
the cache plan and its tests in
`your-web-core/packages/core/test/cache-policy.test.ts`.

## Media storage

Media is stored in the S3-compatible bucket under the `media/` prefix. Payload's
S3 adapter serves `/api/media/file/*` through the app, so browser requests never
need bucket credentials. The bucket intermittently answers a read for an object
that exists with a 403, which the adapter turns into a 500; a page that asks for
a dozen images at once can therefore show a broken image until it is refreshed.
Core wraps the adapter handler and retries the same object twice with a bounded,
jittered backoff before giving up, which recovers that transient failure without
changing which image is served. If every attempt still fails, it resolves the
media document through the same access-checked, hidden-field lookup the adapter
uses and tries the original and then the largest remaining stored variants, so a
document whose variant object is genuinely gone still displays a stored copy. A
substitute is served `no-store` with its validators removed, because media
responses are otherwise cached at the edge for four hours
(`Cache-Control: max-age=14400`) and a different size or crop must not be pinned
under the variant URL. Transform requests and explicit original requests are
retried but never substituted, so image processing always gets the exact source
it asked for. The first substitute or exhausted read for each file logs one
`media read failed` warning, so the next incident leaves a server-side signal
without a warning per page view.

## Forms, email and uploads

- Form definitions and submissions use Payload's form-builder plugin.
- `@your-web-page/yourweb-core/lib/forms/validation.ts` validates public payloads before submission.
- `@your-web-page/yourweb-core/lib/email/FormEmailService.ts` owns the generic
  form-notification mechanics and resolves CMS macros. The branded shell, field
  layout and templates it renders live in this site's `src/content/email`.
- Uploaded files pass through `@your-web-page/yourweb-core/lib/security/scan-file.ts` (ClamAV) before
  storage. Form upload limits are enforced in both the browser and the API.
- Email is configured in `src/payload.config.ts` with `timeZone` and
  `defaultToEmail`; form notifications render through the site's branded shell.

## Security boundaries

- Public mutation routes validate same-origin requests and authenticate with
  Payload. MCP uses its own bearer token and inherits Payload permissions.
- `NEXT_PUBLIC_SERVER_URL`, `PAYLOAD_SECRET`, database credentials, S3 keys and
  provider secrets stay in server-side environment variables.

`getServerSideURL()` returns an optional configured URL;
`getBaseUrl()` is the throwing variant used where a canonical public URL is
mandatory. Keep that distinction.

## Verification

```bash
pnpm typecheck            # types
pnpm lint                # eslint
pnpm test                # unit and contract tests
pnpm test:e2e            # read-only checks against a running site
pnpm exec next build     # production build; needs CMS/database access
```

`pnpm test:e2e` accepts `SITE_URL` and checks `robots.txt`, every advertised
section and news sitemap, the full sitemap, the HTML sitemap, RSS, `llms.txt`,
every indexable URL and the 404 routes. It never writes CMS data.

## Change checklist

1. Put shared domain logic in `@your-web-page/yourweb-core`; keep the site file as a binding
   or override. Never re-create a backend helper in this repository.
2. Read section routes from Settings; never hardcode configured slugs.
3. Add cache tags/paths and a regression test for every new public data source.
4. Keep admin-only secrets out of client components, logs and MCP responses.
5. Add tests for new provider error paths, not only the success path.
6. Run typecheck, lint, unit tests, the production build, and the full-site
   verifier when routing or metadata changes.
