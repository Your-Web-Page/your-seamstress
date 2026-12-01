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
| `/api/core/*` | Forms, social, search, draft and cache routes through one core dispatcher |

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

The backend implementation is owned by `@your-web-page/yourweb-core`. This repository keeps
the site override, the branded admin components, the editorial MCP guide and the
Next route bindings; it does not keep a second copy of the schema, read layer,
cache policy, seed engine, API behavior or provider integrations.

`src/app/(core)/api/core/[[...slug]]/route.ts` is the only custom API file. It
delegates to `@your-web-page/yourweb-core/lib/http/api`, which owns the route table and calls
the handlers in `@your-web-page/yourweb-core/lib/http/routes`. Search, admin
session/document lookup, draft mode, post subscription/sending, cache
invalidation, social OAuth and image conversion are implemented and tested in
core. Payload's own REST and GraphQL traffic uses one separate
`src/app/(core)/(payload)/api/[[...slug]]` binding backed by
`@your-web-page/yourweb-core/payload/api`.

The legacy custom API aliases are intentionally not mounted. Outside
`/api/core/*`, `/api/*` is Payload-only; all site-owned APIs use `/api/core/*`.
OAuth provider redirect URIs must point at
`/api/core/socials/{provider}/callback`.

- `src/payload.config.ts` supplies only this site's brand, admin panel,
  database adapter, content pack and MCP copy. Core supplies the collections,
  globals, plugin stack, upload variants, jobs, generated-types path and startup
  migrations through `createPayloadConfig`.
- `@your-web-page/yourweb-core/payload/collections` and
  `@your-web-page/yourweb-core/payload/globals` define the editing schema.
- `@your-web-page/yourweb-core/lib/cms` is the public read layer. It maps Payload documents
  into the shapes used by pages and wraps published reads in tagged caching.
- `@your-web-page/yourweb-core/lib/site` contains cross-cutting settings: section visibility,
  labels, migrations and social-link parsing.
- `@your-web-page/yourweb-core/cache` owns the cache tags and revalidation plans.
- `@your-web-page/yourweb-core/payload/seed` contains the generic seed engine. This site's
  content pack lives in `src/content/seed` and is passed to the seed endpoint.
  It is never a runtime fallback for missing CMS content.
- The remaining admin TSX in `src/payload/components` is site branding: the
  logo, nav icon and sidebar wordmark. The shared controls (slug, publishing,
  social OAuth, HTML preview, seed/cache tools and default sidebar links) come
  from `@your-web-page/yourweb-core/payload/components`, so a new site does not
  copy them.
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

## Social publishing

`social-integration` is a Payload global. Its read/update access is admin-only,
and its fields hold provider credentials, connected-account state and the
site-wide email switch. Per-group publishing defaults, including subscriber
email subject, sender and HTML, live on generated `publishing-{collection}`
globals such as `publishing-posts`, `publishing-projects` and
`publishing-press`.

- Connect/callback routes implement OAuth for Meta, LinkedIn and Google at
  `/api/core/socials/...`. Shared redirect, cookie and origin behavior lives in
  `@your-web-page/yourweb-core/lib/socials/oauth-route.ts`. The exact provider
  redirect URIs are `/api/core/socials/google/callback`,
  `/api/core/socials/linkedin/callback` and
  `/api/core/socials/meta/{facebook|instagram}/callback`.
- `@your-web-page/yourweb-core/lib/socials/publish-request.ts` loads and validates the entry, resolves
  the image, calls the provider adapter, and records the published post ID and
  timestamp on the document.
- `@your-web-page/yourweb-core/lib/socials/meta-publish.ts` handles Facebook Page photos and Instagram
  media containers. Meta transient failures are retried with bounded backoff.
  Instagram waits for media processing, and recreates an unpublished container
  once if processing fails before giving up.
- `@your-web-page/yourweb-core/lib/http/routes/socials-instagram-image.ts` converts media
  into an Instagram-compliant JPEG when the source image is not already
  acceptable.

Do not retry a network-ambiguous publish blindly; it can create a duplicate
social post. Retry only errors the provider reports as transient.

## Forms, email and uploads

- Form definitions and submissions use Payload's form-builder plugin.
- `@your-web-page/yourweb-core/lib/forms/validation.ts` validates public payloads before submission.
- `@your-web-page/yourweb-core/lib/email/FormEmailService.ts` owns the generic
  form-notification mechanics and resolves CMS macros. The branded shell, field
  layout and templates it renders live in this site's `src/content/email`.
- Subscriber email HTML is site-owned too: `src/content/email/post-email.ts`
  implements core's `PostEmailRenderer` contract, and `src/content/email/post-content.ts`
  turns Post Lexical content into email-safe HTML. Core's `PostMailer` only pages
  subscribers, sends through the configured adapter and builds unsubscribe
  headers; it contains no email design or fallback template.
- Uploaded files pass through `@your-web-page/yourweb-core/lib/security/scan-file.ts` (ClamAV) before
  storage. Form upload limits are enforced in both the browser and the API.
- Subscriber email is separate from form email: `PostMailer` sends only when an
  editor explicitly requests it.
- Email is configured in `src/payload.config.ts` with `timeZone`, `defaultToEmail`
  and `emailRenderer`. The Social → Email tab (enabled switch, title, sender and
  HTML template) is added by `withSocialEmail` in `src/payload/settings-email.ts`;
  core does not define those fields.

## Security boundaries

- Social credentials and OAuth refresh tokens are admin-only. MCP may report
  connection state but must never return secrets.
- Public mutation routes validate same-origin requests and authenticate with
  Payload. MCP uses its own bearer token and inherits Payload permissions.
- Media URLs passed to social providers must be public. `isPrivateUrl` rejects
  loopback, private IP ranges and local hostnames.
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

Social publishing against real provider accounts is an integration test that
cannot run in CI without credentials. Cover request/response behavior with
mocked provider responses and verify the final connection manually in the
admin.

## Change checklist

1. Put shared domain logic in `@your-web-page/yourweb-core`; keep the site file as a binding
   or override. Never re-create a backend helper in this repository.
2. Read section routes from Settings; never hardcode configured slugs.
3. Add cache tags/paths and a regression test for every new public data source.
4. Keep admin-only secrets out of client components, logs and MCP responses.
5. Add tests for new provider error paths, not only the success path.
6. Run typecheck, lint, unit tests, the production build, and the full-site
   verifier when routing or metadata changes.
