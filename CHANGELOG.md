# Changelog

Notable changes to this project are documented here. This changelog follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses dated
versions.

## [Unreleased]

No unreleased changes yet.

## [2026.12.05.0] - 2026-12-05

### Fixed

- **No font flash on refresh** — every face is now preloaded from this site and
  painted with `block` instead of Next's metric-matched local fallback. That
  fallback scaled Arial to 134.59% for the mono labels, so the header and every
  label painted oversized and then snapped to the thinner real face.
  The font stacks no longer name a local face, and headings load the
  server-served serif instead of whichever Georgia/Palatino the device has.

## [2026.12.04.12] - 2026-12-04

### Changed

- **Core 2.0.6** — the shared backend closes social reads when the one-time
  mock cleanup fails and reports that state as degraded, and gives every email
  recipient a plain-text part with their own unsubscribe link. The compliance
  row stays inside the message card, including for a wrapper that returns full
  HTML without a table.

### Fixed

- **Email consent for every recipient** — a multi-recipient social email's
  plain-text part no longer carries the preview address's unsubscribe link, and
  a custom text template gets the consent and unsubscribe paragraph appended.
  A draft saved before those flags existed keeps the text its author wrote.

## [2026.12.04.11] - 2026-12-04

### Removed

- **The finished brand-name migration** — the startup step that moved the old
  `brand` macro into the site-name and legal-name macros has been deleted, along
  with its stored-version pager. The deployed content already uses the new
  macros, and a fresh seed creates them.
- **Compatibility import paths** — the site now imports core's public `/routing`
  and `/cache` entry points; the deep `lib/routing` and `lib/cache` shims are
  gone from core 2.0.0. The social `mode` field, mock-mode guards and any mock
  connection rows are gone too; boot deletes rows the old mock mode left.

## [2026.12.04.10] - 2026-12-04

### Fixed

- **Stored credentials are safe to manage** — the token key can be saved even
  with rows left by the old mock mode present, unsafe key changes and keys under
  16 characters are refused, a stored credential can be removed (including one
  shadowed by an environment variable), unreadable values are only replaced after
  confirmation, and two sessions can no longer overwrite each other's save.

## [2026.12.04.9] - 2026-12-04

### Changed

- **Social credentials can live in the CMS** — Social publishing now has a
  Server secrets card for the token key and the Meta, Google and LinkedIn app
  credentials. Values are encrypted with a `PAYLOAD_SECRET`-derived key, never
  returned to the browser, and loaded on boot, so connecting no longer needs a
  redeploy. Environment variables still win, and the token key is locked while
  accounts are connected because their tokens are encrypted with it.

- **Core 1.0.4 keeps social links valid** — setting or rotating `SOCIAL_TOKEN_KEY`
  no longer changes the signature on a draft image or an unsubscribe link, because
  signing now always derives from `PAYLOAD_SECRET`; the key is used only to
  encrypt provider tokens.

### Fixed

- **Social Settings can be read at a glance** — the NEEDS RECONNECT badge and the
  "Connecting needs …" guidance use the admin theme colours, so they are amber
  instead of blending into body text, and the live banner only appears once the
  server can encrypt tokens and every provider has credentials.
- **A draft with an image renders on the live site again** — core 1.0.2 restored
  the signing key that removal of mock mode had dropped.
- **A failed connection is visibly an error** — its card edge uses a real colour
  token instead of one this admin never defined.

## [2026.12.04.8] - 2026-12-04

### Changed

- **Social publishing connects for real** — mock mode is gone. Connecting a
  provider runs its OAuth flow and stores the encrypted tokens in the
  `social-connections` collection, so Settings, the account pickers, the post log
  and publishing all talk to the provider APIs. It needs `SOCIAL_TOKEN_KEY` and
  that provider's app credentials; without them the Connect buttons say which
  variable is missing instead of simulating a connection.
- **Core 1.0.1 replaces the patch bridge** — the site now installs the published
  package, so the six-file patch is deleted along with its runbook. The macro
  save, cache refresh, newsletter naming and admin label fixes it carried are in
  the release itself.

### Fixed

- **Site tools cards no longer collide** — the tool cards are laid out by the
  dashboard itself instead of Payload's `Card`, whose action slot is an absolute
  overlay, so every description printed on top of its own title. The cards now
  stack the title, description and button, and take their colours from the
  admin theme tokens instead of the `--theme-elevation-*` names this admin build
  does not define.

### Changed

- **Site tools calls the list Subscribers** — the card that opens the
  `newsletter-subscribers` collection no longer says "Newsletter", matching what
  the site calls its updates.

## [2026.12.04.7] - 2026-12-04

### Changed

- **Core's unsubscribe pages stop naming the list** — they now talk about
  "these emails", so a site that calls its updates something else never shows a
  subscriber the word "newsletter". Delivered through the core patch bridge; the
  source change and changeset live in `your-web-core`.

## [2026.12.04.6] - 2026-12-04

### Changed

- **The footer signup is named after the section** — the block above the email
  field prints the feed section's Settings label (`Threads`) instead of a
  hardcoded "Newsletter", so renaming that section there carries through to
  the site.

## [2026.12.04.5] - 2026-12-04

### Fixed

- **The wordmark stops switching face on refresh** — the script face is
  preloaded and now uses `font-display: block` instead of `swap`, so the
  metrics fallback is never painted first; the header, drawer, footer and hero
  draw Alex Brush from the first frame in both the public and preview layouts.

## [2026.12.04.4] - 2026-12-04

### Fixed

- **Header wordmark no longer snaps on load** — the script face behind the
  header, drawer and footer wordmark is preloaded with the document, so a
  refresh paints `Your Seamstress` in Alex Brush straight away instead of
  showing the fallback face and then swapping to the script one.

## [2026.12.04.3] - 2026-12-04

### Changed

- **Confirmation pages use the site's name for the list** — the newsletter
  confirmation and unsubscribe pages print the feed section's Settings label
  (`Threads`) instead of a hardcoded "Newsletter", so renaming that section in
  Settings carries through to the pages a subscriber lands on.

## [2026.12.04.2] - 2026-12-04

### Changed

- **Logo name macro** — the header, mobile drawer and footer wordmark render the
  new `logo-name` macro (`Your Seamstress`), which the name migration creates on
  existing installs, so the logo text is edited in the CMS instead of code.
- **Newsletter confirmation emails resolve macros** — the core patch now resolves
  `settings.brand` before the confirmation email is built, so subscribers get
  the site name instead of `{{macros-site-name}}`.

## [2026.12.04.1] - 2026-12-04

### Changed

- **Trade-name statement off the page** — the footer no longer prints it and the
  structured data omits it. Core still keeps the required Settings field; the
  site just stops publishing the value.
- **One brand wordmark everywhere** — the header, the mobile drawer and the
  footer all render the code-drawn wordmark from
  `src/components/brand/BrandLogo.tsx`, so the public site no longer picks
  between the light/dark images generated from the logo sets.
- **Trade-name statement dropped from the seed** — `COMPANY.legal` no longer
  carries a trade-name statement and the name migration no longer matches
  against that value.
- **Site tools owns the admin actions** — the Site tools dashboard is rebuilt
  from Payload's admin components (`Card`, `Button`, `Banner`, `CheckboxInput`),
  and the live-editing switch, the content reseed and the cache clear all live
  there. The `visual-editor` global leaves the sidebar and Settings no longer
  carries the seed/cache panel.

## [2026.12.04.0] - 2026-12-04

### Added

- **Content name and macro guide** — `docs/content-names-and-macros.md` defines
  the site name (`Your Seamstress and Embroidery`) and legal name
  (`Your Seamstress`), their surfaces, token and Macro-block storage, save
  validation, cache behavior and the startup migration.
- **Coding standards** — `docs/coding-standards.md` records the TypeScript,
  module-boundary, migration, test and documentation rules for future changes.
- **Core macro documentation** — core's `docs/macros.md` documents token and
  block storage, relationship-wrapper validation, cache invalidation and the
  admin field contract.
- **Temporary core patch runbook** — `docs/core-patch.md` documents the five
  patched files, regeneration, clean-install verification and removal once the
  fix ships in a core release.

### Changed

- **Two-name content model** — the full site name is used in the header,
  ordinary pages and SEO; the legal name is used in the footer, Terms, Privacy
  and the home script hero. Settings labels the sources **Site name** and
  **Legal name**.
- **Name migration covers versions and retries safely** — current content,
  drafts, Settings and stored page/collection/global versions are migrated; the
  legacy `brand` macro is deleted only after every rewrite reports success. A
  failed pass keeps it, logs why and retries on the next boot, so restoring an
  older revision cannot reintroduce a dead reference.
- **Name traversal is shared** — legal-name and site-name rewrites use one
  recursive walker instead of two copies that could drift, and stored-version
  paging now lives in a focused module with paginated success and failure-path
  tests.

### Fixed

- **Intermittent macro save errors** — validation accepts the admin
  relationship wrapper and re-reads the committed macro collection before
  reporting a reference as missing.
- **Macro updates clear cached pages** — macro and Settings writes invalidate
  dependent pages, globals and metadata routes immediately and again after the
  commit, and the admin macro picker no longer serves a cached value.
- **Footer legal identity** — the footer wordmark's accessible label uses the
  legal name, matching the visible wordmark and copyright.

## [2026.12.02.4] - 2026-12-02

### Changed

- **Macro text replaces Lexical for plain CMS copy** — service summaries, project
  copy, testimonial quotes, post excerpts, page-builder headings and most
  descriptions, and link labels now use core's macro-aware text and textarea
  fields. Long-form bodies (Posts, Services, the page content block and
  site-collection bodies) stay in the Lexical editor, as do the copy fields whose
  inline macros carry links: footer contact, FAQ answers and contact-card
  descriptions. Custom link URLs also stay rich because a
  Macro block supplies the href. Core 0.21.8 adds a startup migration that
  flattens existing Lexical values in the converted fields to
  `{{macros-key}}` tokens, so the deployed content keeps working without a
  reseed.

## [2026.12.02.3] - 2026-12-02

### Changed

- **Site-owned content taxonomies** — Project Types, Post Categories,
  Testimonial Sources and FAQ Categories now live in the site and are passed
  through `defineSite.collections`. Each group lists the taxonomy collections it
  owns in `src/content/groups.ts`, and the site derives its taxonomy registry
  from those groups. Core 0.20.2 ships only system collections, derives cache
  tags, search labels, seed wiping and seed status from the declaration, rejects
  an unregistered taxonomy at config build, and no longer ships generated types;
  `pnpm generate:types` writes them to `src/payload-types.ts`.

## [2026.12.02.2] - 2026-12-02

### Fixed

- **The release step no longer fails when `main` moves** — it records the
  changelog from the current tip of `main` and retries there instead of rebasing
  its own commit over a newer one, which conflicted in `CHANGELOG.md` and failed
  the whole run, skipping the deploy. A run that finds the entries already
  recorded publishes nothing and passes.

## [2026.12.02.1] - 2026-12-02

### Changed

- **CI runs on every push** — the `pull_request` trigger is gone. Changes land by
  pushing straight to `main`, so the push itself runs `Validate`, then the Docker
  smoke gate, then (on `main`) the release step and `Deploy`. A push to any other
  branch runs the same gate once and stops before deploying.

## [2026.12.02.0] - 2026-12-02

### Changed

- **One CI run per change** — `CI` (`ci.yml`, formerly `build-and-deploy.yml`)
  is now the single entry point for checks: `Validate`, then the reusable Docker
  smoke gate, then the release step on `main`, and `Deploy` still starts only
  once the whole run succeeds. Pushes are limited to `main`, so a pull request no
  longer starts duplicate CI and Docker smoke runs for the same commit, and
  `docker-smoke.yml` no longer matches events on its own.

## [2026.12.01.0] - 2026-12-01

### Added

- **Reusable site collections from core** — sites can now describe a public
  content group (Galleries, Press, Locations, etc.) with one
  `SiteCollectionDefinition` and get the Payload collection, public-read access,
  admin group, standard entry fields, automatic slugs, SEO fields, redirects,
  canonical URLs and Pages path reservation from
  `@your-web-page/yourweb-core`. The site keeps its read mapping, routes,
  sitemap entries and navigation.

### Removed

- **Locations demo** — the temporary `/locations` routes, site collection
  definition, read helper, sitemap/HTML-sitemap entries and focused tests used
  to exercise the core API were removed. The reusable core foundation remains;
  no public site collection is currently enabled on this site.

### Changed

- **Email design is site-owned** — core no longer contains any email layout,
  brand palette, tagline or fallback template. This site supplies a complete
  `emailRenderer` (`src/content/email/post-email.ts`) and renders Post content
  into email-safe HTML itself. The Social → Email tab is added here by
  `withSocialEmail`; core's `PostMailer` now only pages subscribers, sends
  through the configured adapter and builds unsubscribe headers. The site's
  enable switch, subject template and From name/address now drive delivery;
  disabling email hides the send button and refuses direct sends.
- **Site collection documentation** — both projects now document the full API,
  generated behavior, route/path contract, read layer, integration recipe,
  validation and limits.

## [2026.11.30.10] - 2026-11-30

### Fixed

- **Google Business Profile sign-in, disconnect and publishing** — the Google consent screen now asks which account to use on every connect, so signing in with one email no longer blocks a second one; a connected Google panel can reconnect without disconnecting first; disconnecting revokes the grant at Google and reloads the panel, so the connection really clears; and an account without a Business Profile location now reports a clear error instead of saving a connection that leaves Posts and Projects without a **Publish to Google Profile** option. Ships with the next core release.

## [2026.11.30.12] - 2026-11-30

### Fixed

- **CI seed no longer logs cache errors** — the disposable CI seed now runs inside the cache-invalidation suppression, so Docker smoke runs stop emitting `[cms-cache] revalidation skipped outside a request` and `ECONNREFUSED 127.0.0.1:3001`. Production builds and runtime were already clean.
- **Media fallback keeps legacy sizes** — core 0.8.11 still falls back to pre-Payload-4 `sizes` entries, warns separately for a substitute versus a total failure for the same file, and stops retrying and substituting once the client request is aborted.

## [2026.11.30.11] - 2026-11-30

### Fixed

- **Image retries are bounded and logged** — core 0.8.10 retries a failed image read twice, then substitutes a stored copy. Only transient errors are retried, the worst case is bounded to three attempts plus one per fallback candidate, and the first substitute or exhausted read for each file writes one `media read failed` warning instead of one per page view.

## [2026.11.30.10] - 2026-11-30

### Fixed

- **Transient image reads are retried** — core 0.8.9 retries the same stored object with a bounded, jittered backoff before giving up, because the S3 provider intermittently answers a read for an existing image with 403 when a page loads many at once. A burst can no longer leave a broken image that only a refresh repairs.
- **Substitute images are never cached** — when core does fall back to a stored copy, the response is `no-store` with its validators dropped. Media responses are otherwise cached at the edge for four hours, so a transient failure could pin the original image or a different crop under the requested variant URL.

## [2026.11.30.9] - 2026-11-30

### Fixed

- **Build cache is kept on boot** — core 0.8.8 suppresses cache invalidation while Next prerenders and while startup migrations run. The Docker build already generates the route cache, so the container no longer logs `revalidation skipped outside a request` or `ECONNREFUSED 127.0.0.1:3001` and no longer clears the pages it just built. Saves made after startup still revalidate normally.
- **Missing image variants fall back** — the S3 media route now retries a missing generated size through the original and the largest stored variants. It resolves the media document itself for the unprefixed URLs used by `_next/image`, so a size the bucket could not serve still displays a stored copy instead of returning a 500.

## [2026.11.30.8] - 2026-11-30

### Changed

- **Core 0.8.6 search hardening** — post category filters are case-insensitive, non-post search scans the full index instead of a fixed page, and Payload initialization failures return the generic search error.

## [2026.11.30.7] - 2026-11-30

### Changed

- **Core 0.8.5 search filters** — non-post query and category filters now run after normalization, so project and FAQ searches match existing index rows. Public 500 responses no longer include raw internal error messages.

## [2026.11.30.6] - 2026-11-30

### Changed

- **Core 0.8.4 project search fields** — project types resolve to category labels and project tag strings survive the public search projection.

## [2026.11.30.5] - 2026-11-30

### Changed

- **Core 0.8.3 public search contract** — non-post search now returns only the public result fields, resolves FAQ and project category labels, and drops raw Payload fields and internal ids. The FAQ smoke check enforces that exact shape.

## [2026.11.30.4] - 2026-11-30

### Changed

- **Core 0.8.2 search resolution** — legacy FAQ search-index rows now resolve to their published document, using the question and key id as the title and slug. Drafts and rows without a usable title or slug are omitted instead of returning an id as a slug.
- **Cutover smoke coverage** — Docker smoke now checks the canonical `/api/core/search` and `/api/core/admin/session` endpoints and verifies that the retired `/api/socials/status` alias stays a 404.
- **robots.txt cleanup** — the block list is reduced to `/api/`, `/admin` and `/unsubscribe`, with `/api/media/` still allowed; retired aliases are no longer advertised.

## [2026.11.30.3] - 2026-11-30

### Changed

- **Organization migration** — the repository and the shared package now live under the `Your-Web-Page` organization. Install the public `@your-web-page/yourweb-core` 0.8.1 package (GitHub Packages still requires a registry token); the source imports, import map, CI registry scope and Docker package auth all use the new scope. The Payload admin login remains at `/admin/login` and uses the existing database users.
- **Shared admin UI moved into core** — `@abdulmalik813/yourweb-core` 0.6.0 now owns the slug field, publishing panels, social OAuth panels, HTML preview, seed/cache tools and default sidebar links. This repository keeps only `BrandLogo`, `BrandIcon`, `BrandNav` and the site configuration, so the site no longer carries copies of generic Payload admin components.
- **Backend route group** — Payload admin/API and the custom API now live together under `src/app/(core)`, with Payload in `(core)/(payload)` and custom endpoints in `(core)/api/core`. Route groups keep `/admin`, `/api` and `/api/core` unchanged. The admin layout and `custom.css` remain site-owned and editable.
- **Backend moved to `@abdulmalik813/yourweb-core`** — the Payload config factory, collections, globals, fields, plugins, CMS read layer, cache policy, seed engine, email/forms, media, social publishing and SEO helpers now come from the hosted `@abdulmalik813/yourweb-core` 0.5.0 package on GitHub Packages. This repository keeps the site override, content seed pack, branded admin TSX, frontend components and thin Next bindings.
- **Core owns the backend defaults** — `createPayloadConfig` now assembles the standard schema, plugin stack, media transforms, scheduled jobs, generated-types location and startup migrations. The site config is limited to its admin panel, database adapter, seed pack and MCP copy, so a new site does not recreate backend wiring.
- **One catch-all for each API family** — every custom endpoint is served by `src/app/(core)/api/core/[[...slug]]`, and Payload REST + GraphQL share `src/app/(core)/(payload)/api/[[...slug]]`. The legacy `/api/search`, `/api/admin/*`, `/api/draft/*`, `/api/posts/*`, `/api/revalidate-all` and `/api/socials/*` rewrites have been removed; every caller now uses `/api/core/*`. Update Google, LinkedIn and Meta authorized redirect URIs to `/api/core/socials/...`. The internal Payload search collection now requires an authenticated admin, while the public site search remains at `/api/core/search`. `src/app/(core)/(payload)/custom.css` and the admin layout stay site-owned so the CMS stylesheet remains editable here.

## [2026.11.30.2] - 2026-11-30

### Changed

- **Seed header navigation** — a fresh seed now matches the live site's header exactly: a Services dropdown (Tailoring & Alterations, Custom Sewing, Embroidery), From the Shop, a Visit Us dropdown (Visit, About, Our Process), Kind Words, Threads and FAQs, with a Book now button to Contact.
- **Seed section names and routes** — a fresh seed now labels Projects as From the Shop at `/from-the-shop` and gives FAQs the alias FAQs (singular FAQ, plural FAQs) at `/faqs`. Existing CMS data and URLs are unchanged until the seed is rerun.

## [2026.11.30.1] - 2026-11-30

### Changed

- **Seed section names and routes** — a fresh seed now labels Projects as From the Shop and FAQs as Frequently Asked Questions at `/from-the-shop` and `/faqs`. Existing CMS data and URLs are unchanged until the seed is rerun.

## [2026.11.30.0] - 2026-11-30

### Changed

- **Documentation and cleanup** — added an architecture guide, corrected the README release and deployment instructions, added a `pnpm typecheck` CI step, consolidated social OAuth redirect/cookie/origin handling and channel-status mapping, and removed the redundant `absoluteUrl` SEO alias.
- **Seed section names and routes** — a fresh seed now labels Projects as Our Crafts, Posts as Threads, Testimonials as Kind Words, and FAQs as Good to Knows at `/our-crafts`, `/threads`, `/kind-words` and `/good-to-knows`. Existing CMS data and URLs are unchanged until the seed is rerun.
- **Subscriber email section tokens** — emails now receive the configured display name, singular label, plural label and slug for every content section (`project-*`, `post-*`, `service-*`, `testimonial-*` and `faq-*`), so the seeded header, button and footer no longer hard-code section names.

### Fixed

- **Meta publishing retries** — Facebook and Instagram publishing now retries temporary Graph API and network failures, waits longer for Instagram media processing, and recreates a failed Instagram container once before giving up.
- **Maintenance scripts and assets** — `pnpm clean` now works on every platform, and the unused tracked `hero-typewriter-fix.png` screenshot was removed.

## [2026.11.29.2] - 2026-11-29

### Added

- **Read-only full-site verifier** — `pnpm test:e2e` checks `robots.txt`, every advertised section and news sitemap, the full sitemap, the HTML sitemap, the RSS feed, `llms.txt`, every indexable URL and the 404 routes. It accepts `SITE_URL` and never signs in or writes CMS data.
- **Cache and MCP regression coverage** — tests now assert the exact tags and paths cleared for collection writes, deletes, macros, Settings, section-page globals, sitemaps and metadata routes, plus the MCP Social Integration global, content guide and LinkedIn status.
- **Testimonials section** — Testimonials now has a landing-page global, a Settings route, and a section link type like Projects, Posts and Services. Existing Testimonials Pages content is migrated on startup.
- **FAQs section** — FAQs now has a landing-page global, a Settings route and a section link type like the other content sections. Existing FAQ Pages content is migrated on startup, and old FAQ navigation/footer links are repaired.
- **FAQ categories** — added a `faq-categories` collection with title, slug and sort order. FAQs reference a required category, and existing FAQ groups are migrated into categories on startup.
- **Per-section visibility switches** — Projects, Posts, Services, Testimonials and FAQs can each be turned off from Settings. Disabled sections return 404, close collection writes, remove their entire admin group (landing page, taxonomies and collection), and disappear from navigation, footer, search, feeds, sitemaps and page blocks.
- **Section SEO tabs** — each section landing page now has the SEO plugin’s tabbed editor. Title, description and URL generate from the configured section and page content, and the image generator uses the site-wide SEO image from Settings.

### Changed

- **Social Integration global** — the Social global now uses the `social-integration` slug and is labelled **Social Integration** in the admin. A startup migration moves the existing global document so saved credentials, templates and channel settings are preserved.
- **MCP Social Integration** — added the `social-integration` global to the MCP schema and updated the content guide and channel-status resource for the Social Integration rename, LinkedIn publishing and automatic cache invalidation. Social credentials remain admin-only; the status resource reports connection state without returning secrets.
- **Media admin group** — the Media collection now sits in the Content group instead of its own group.
- **Settings → Section configuration tab** — all five sections live in their own tab with public label, singular label, plural label and **Slug** fields. The alias and URL fields appear only while a section is on, and missing values fall back to that section’s defaults. The old standalone Posts switch and “URL segment” wording were removed.
- Section links throughout the site now resolve their aliases, slugs and visibility from Settings.
- Admin navigation now follows the same section aliases: group headings, landing-page labels, project types, post categories, testimonial sources and FAQ categories all use the configured names.

### Removed

- **One-off link normalization script** — removed `scripts/normalize-links.ts`; link normalization continues to run through the CMS seed logic.

### Fixed

- **Settings and macro cache invalidation** — saving Settings now clears cached macro links and every section landing-page global, because section URLs are baked into those values. Macro edits now also clear the section-page globals and post-category reader, so a changed contact value or link cannot linger on a section page or listing.
- Generated slugs for Projects, Posts, Services, Pages and taxonomy terms now reject the site’s fixed reserved routes and every section slug currently configured in Settings, so normal content cannot shadow a section or system URL.

## [2026.11.29.1] - 2026-11-29

### Added

- **Form email `includeAttachments` checkbox** — added an `Attach uploaded files` (`includeAttachments`) checkbox to each email entry in Forms (`src/payload/plugins/formBuilder.ts`) and updated `FormEmailService` to attach uploaded files only to emails with `includeAttachments` checked rather than inferring from the recipient address.
- **Instagram JPEG conversion endpoint** — added `GET /api/socials/instagram-image?id=<mediaId>` using `sharp` to convert non-JPEG uploads (e.g. PNG, WebP) and out-of-range aspect ratios into Instagram-compliant JPEGs automatically when publishing Projects or Posts to Instagram.
- **MCP `publishToSocial` tool** — agents can now publish a post or project to Facebook, Instagram or Google Business Profile directly via MCP, using `loadEntry` + `publishSocialEntry` from `publish-request.ts`. No HTTP round-trip or origin check required.
- **MCP `socialStatus` resource** — live JSON snapshot of all channel connection states (Facebook, Instagram, Google Business Profile, email) exposed as a `payload://social-status` MCP resource alongside the existing `contentGuide` and `contentIndex`.
- **MCP `contentIndex` extended** — now includes projects with per-entry social publish timestamps in addition to pages and posts.
- **Exported `loadEntry`, `isSocialPublishChannel`** from `src/lib/socials/publish-request.ts` so they can be called from outside the HTTP handler without duplicating validation logic.
- **Projects collection** — added `googleProfilePostId` and `googleProfilePublishedAt` hidden fields (parity with Posts); were present in `payload-types.ts` but missing from the collection config.

### Changed

- **MCP collection descriptions** updated for all collections and globals to document publishing behaviour, image fallback chain, platform-specific API shapes (Facebook Graph, Instagram two-step container, Google Business Profile `/localPosts` vs `/media`), the `sendPost` email flow, and how status is received from `GET /api/socials/status`.
- **MCP media upload guidance** — documented all three upload paths (`externalURL`, `uploadMedia` base64, and `getUploadInstructions` staged HTTP PUT) in `contentGuide`, `media`, and `uploadMedia` descriptions for clients like ChatGPT and Claude, and updated `uploadMedia` to strip an optional `data:...;base64,` prefix.
- **Seed posts** (`src/payload/seed/posts.ts`) replaced entirely with 9 high-quality, original articles across four categories: Alterations (fittings, trying on clothes, letting out/taking in), Embroidery (thread types, thread colours, digitising, workwear orders), and Care (embroidered garments, wool and tailored pieces).

## [2026.11.29.0] - 2026-11-29

### Added

- Added `MacroText` and Lexical `inlineBlocks.macro` rendering so macros with custom links render as links across rich text and footer contact details.
- Added a `contact` rich-text field (with macro support) to the `Footer` global.
- Added JSDoc documentation across `src/` modules, components, and helpers.

### Changed

- Reorganized `src/components/` and `src/lib/` into domain-grouped subdirectories and moved page layout components (`CmsPageLayout`, `DetailPage`) to `src/components/pages/` and `resolvePageContent` to `src/lib/cms/resolve-page.ts`.
- Moved all seed-only helpers and constants into `src/payload/seed/lib/`.
- Converted relative imports inside `src/` to `@/` path aliases.
- Removed redundant `AutoLink` utilities and thin single-function modules (`map-attribution.ts`, `routing/routes.ts`, `http/email-address.ts`).

## [2026.11.27.0] - 2026-11-27

### Added

- Added a separate testimonial-sources collection for Google, Facebook, Instagram and Yelp, and source tabs on the testimonials page that only appear when an approved quote uses that source.

### Changed

- Removed the optional production Compose file and environment template; the published image is deployed directly.
- Refined the homepage and testimonials copy, restored the site's established visual system, and moved every card and form surface onto the shared shadcn primitives.

## [2026.11.26.2] - 2026-11-26

### Added

- Added optional reference-photo and PDF uploads to the Contact form, with a configurable per-field file limit, ClamAV scanning before storage, and attachments on the shop notification email.
- Bundled ClamAV into the runtime Docker image so form uploads can be scanned without a separate ClamAV service.
- Added a GHCR-backed production Compose file and production environment template.

## [2026.11.26.1] - 2026-11-26

### Added

- Added the embroidery-only update directly below “Contact us your way” on the Contact page.

### Changed

- Removed the street address from the homepage hero and footer; Contact and Visit carry the full address.
- Balanced four-card sections with a four-column desktop layout.

### Fixed

- Removed the duplicate paused-tailoring notice from the Contact hero so the update block carries it once.

## [2026.11.26.0] - 2026-11-26

### Added

- Launched the Your Seamstress site on Next.js 16 and Payload 4, with CMS-managed Home, About, Our Process, Visit, Testimonials, Services, Projects, Posts, FAQ, Contact, Privacy, and Terms pages.
- Added CMS collections for services, projects, Posts posts, FAQs, testimonials, forms, navigation, footer, and site settings.
- Added the contact form with validation, spam protection, and email notifications.
- Added the Payload admin with media uploads, live preview, draft mode, and an MCP endpoint for content management.
- Added SEO foundations: page metadata, canonical URLs, structured data, Open Graph images, sitemap, robots, RSS, and a news sitemap.
- Added event-driven cache invalidation, incremental static regeneration, and a “Clear All Cache” action in the admin.
- Added CMS-managed redirects and a Docker-based local stack for MongoDB, S3-compatible storage, and Mailpit.
- Added the Docker image and GitHub Actions deployment workflow.

### Changed

- Built the visual system around the Your Seamstress brand: wine and rose palette, script headings, stitched backgrounds, rounded cards, and responsive navigation.
- Made “9 AM to 8 PM daily, by appointment only” prominent in the home hero and footer, and consistent across Contact, Visit, FAQ, and Terms.
- Replaced “workroom” with the simpler “shop” throughout the site copy and CMS seed.
- Renamed the “Craftsmanship” process step to “Sewing”.
- Removed repeated hours, stats, and call-to-action copy from the page seeds.
- Refreshed page copy and metadata for services, projects, Posts, FAQs, testimonials, and page headers.
- Widened page headers and removed the Next.js redirect and rewrite table while keeping CMS redirect support.
- Improved testimonials and project pagination, unified card styling, and replaced the contact map.
- Updated email sender formatting and normalized punctuation across the site.
- Refined desktop and mobile navigation styling and animations.

### Fixed

- Corrected the About page timeline and the shop naming used across the site.

[Unreleased]: https://github.com/Your-Web-Page/your-seamstress/compare/2026.12.05.0...HEAD
[2026.12.05.0]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.05.0
[2026.12.04.12]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.12
[2026.12.04.11]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.11
[2026.12.04.10]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.10
[2026.12.04.9]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.9
[2026.12.04.8]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.8
[2026.12.04.7]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.7
[2026.12.04.6]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.6
[2026.12.04.5]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.5
[2026.12.04.4]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.4
[2026.12.04.3]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.3
[2026.12.04.2]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.2
[2026.12.04.1]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.1
[2026.12.04.0]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.04.0
[2026.12.02.4]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.02.4
[2026.12.02.3]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.02.3
[2026.12.02.2]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.02.2
[2026.12.02.1]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.02.1
[2026.12.02.0]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.02.0
[2026.12.01.0]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.12.01.0
[2026.11.30.10]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.10
[2026.11.30.9]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.9
[2026.11.30.8]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.8
[2026.11.30.7]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.7
[2026.11.30.6]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.6
[2026.11.30.5]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.5
[2026.11.30.4]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.4
[2026.11.30.3]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.3
[2026.11.30.2]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.2
[2026.11.30.1]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.1
[2026.11.30.0]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.30.0
[2026.11.29.2]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.29.2
[2026.11.29.1]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.29.1
[2026.11.29.0]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.29.0
[2026.11.27.0]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.27.0
[2026.11.26.2]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.26.2
[2026.11.26.1]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.26.1
[2026.11.26.0]: https://github.com/Your-Web-Page/your-seamstress/releases/tag/2026.11.26.0
