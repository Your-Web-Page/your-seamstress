# Your Seamstress

Your Seamstress is the website and content platform for a tailoring and
embroidery shop in Charlottetown, Prince Edward Island. It is one Next.js 16
application: the public marketing site and the Payload 4 CMS that powers it are
served from the same origin.

Visitors can browse services and past projects, read Posts, see
testimonials, and get answers from the FAQ before sending the contact form. The
studio edits every one of those pages from a branded admin panel at `/admin` -
no code changes and no separate CMS deployment.

The admin's **Site tools** page is the entry point for the newsletter
audience, contact inbox, webhooks, announcement settings, health check and CSV
downloads, and it owns the live-editing switch, the content reseed and the
cache clear. The newsletter and webhook collections keep direct admin URLs but
are hidden from the sidebar, so the existing navigation does not grow when
those tools change. The Live editing global stays registered for previews but
is hidden from the sidebar for the same reason. The pre-existing Form
Submissions collection remains in the sidebar; the dashboard links to the same
inbox.

## What the site includes

- CMS-composed pages: Home, About, Contact, Privacy, plus any new page an
  editor adds.
- Section landing pages for Projects, Posts, Services, Testimonials and FAQs,
  each with Settings-controlled labels, visibility and URL slug, plus an SEO
  tab with generated metadata and a Settings-image fallback.
- Services and projects, each with a detail page, media-library images, and SEO
  metadata.
- A Posts archive with article pages and an RSS feed. The full sitemap lives at
  `/sitemap.xml`; section and news sitemaps are named from the configured URL
  slugs, so a Posts archive gets `/posts-sitemap.xml` and
  `/posts-news-sitemap.xml`.
- Configurable Projects, Posts, Services, Testimonials and FAQs sections: each has a visibility switch, public alias, singular and plural labels, and URL slug in Settings.
- FAQ categories with their own collection and sort order, plus a form-builder contact form.
- A newsletter signup in the footer with double opt-in, confirmation and
  one-click unsubscribe; confirmed addresses and their consent dates live in
  the admin's **Site tools** page.
- A contact-form inbox with new/read/replied/archived statuses, internal notes,
  an automatic handled date and authenticated CSV downloads for both the inbox
  and newsletter audience.
- An editor-managed announcement bar with an optional schedule, three tones and
  a dismissible notice.
- Signed outbound content webhooks for other apps and automations, plus a
  public `/api/core/health` readiness endpoint for uptime monitors. Each new
  feature opens from **Site tools**, so the sidebar keeps its existing shape.
- Live preview and draft mode, so editors can review changes before publishing.
- Prerendered public pages stay cached until a CMS write invalidates them.
  Publishing, updating, unpublishing or deleting content clears the affected
  pages, listings, sitemaps, feed, `llms.txt` and `robots.txt`; macro and
  Settings edits clear every route that embeds a resolved macro or section URL,
  and deletes clear every prerendered route. **Site tools** also has a
  "Clear all cache" button and the content reseed.
- SEO plumbing: sitemap, robots, canonical URLs, structured data, and generated
  Open Graph images.
- An MCP endpoint at `/api/mcp`, so an agent with an API token can manage content
  and upload media within the same permissions as the admin panel.

## Stack

- Next.js 16 (App Router, React 19, ISR) with Tailwind CSS
- Payload 4 on MongoDB, with Lexical rich text, drafts, versions, and live preview
- S3-compatible media storage with Sharp image variants
- ClamAV virus scanning for form uploads
- Nodemailer over SMTP for transactional email
- A Docker image published to GitHub Container Registry and deployed by Dokploy

## CMS data and preview

The public site reads its content and branding from Payload. The two names and
their token/block storage are defined in
[docs/content-names-and-macros.md](./docs/content-names-and-macros.md). The backend lives
in `@your-web-page/yourweb-core`: the config factory, collections, globals, fields, plugins,
CMS read layer, cache policy, seed engine, email/forms, media and SEO helpers. This repository keeps the site config override in
`src/payload.config.ts`, the page layout in `src/payload/fields/pageLayout.ts`, the content
seed pack in `src/content/seed`, the branded admin components, frontend components and thin Next route bindings. All custom APIs
share one `src/app/(core)/api/core/[[...slug]]` dispatcher, and Payload REST +
GraphQL share one `src/app/(core)/(payload)/api/[[...slug]]` binding. The admin
layout and `src/app/(core)/(payload)/custom.css` stay here so the admin
stylesheet remains fully editable. Site tests stay in `test/`. Core is installed
from GitHub Packages as `@your-web-page/yourweb-core`; CI and Docker authenticate
with the workflow token. Published Payload reads use tagged Next.js caching, and
Payload writes invalidate the related cache tags and routes. Settings changes
additionally clear cached macro links and every section-page global, because
section routes are resolved into those cached values.

Core ships system collections (`media`, `macros`, `form-uploads`,
`newsletter-subscribers`, `webhooks`, `webhook-deliveries`, `users`), Settings,
Navigation, Footer, Site tools, its plugins and backend helpers. Every content
collection is site-owned: the page collection and group pairs in
`src/content/groups.ts`, plus the taxonomies in
`src/collections/taxonomies.ts`. Each group lists the taxonomy collections it
owns (`taxonomies: [ProjectTypes]`), and core derives cache tags, search
labels, admin labels, seed wiping and seed status from that declaration and its
relationships.

The site also owns its generated Payload types: `pnpm generate:types` writes
`src/payload-types.ts`, which is committed and augments Payload's collection
slugs and document shapes.

Live preview requires `NEXT_PUBLIC_SERVER_URL` to point to this site and an
authenticated Payload session on the same origin. Preview links enable Next.js Draft Mode through
`/api/core/draft/enable`; use `/api/core/draft/disable` to leave preview. Pages, services,
projects, Posts, FAQs, and testimonials support draft versions, so apply the
corresponding Payload database schema changes before deploying.
Authenticated editors see a site toolbar with links to Payload Admin and controls
to enable or exit preview mode.

## Run locally

**Prerequisites:** Node.js 24.22.3 or newer, pnpm, and Docker Compose.

1. If `.env` does not exist, copy `.env.example` to `.env`; otherwise merge its required values into your existing file.
2. Start MongoDB, Silo, ClamAV, and the local Mailpit inbox:
   `docker compose -f docker-compose.dev.yml up -d mongodb silo-s3-init clamav mailpit`
3. Install dependencies:
   `pnpm install`
4. Start the development server:
   `pnpm dev`
5. Open `http://localhost:3001`.

All outgoing local email is captured by Mailpit at `http://localhost:8026`; no real mail is sent.

## Database

MongoDB is the only supported Payload database. Local development uses the
single-node replica set in `docker-compose.dev.yml`; production uses the
MongoDB connection string configured in `DATABASE_URI`. Payload media files
are stored in the S3-compatible bucket configured by `S3_BUCKET`. Form uploads
use the same bucket under the `form-uploads/` path and are scanned by ClamAV
before they are stored. Each upload field in the form builder has a **Maximum
files** setting, which is enforced by both the public form and the submission
API. Local development uses Silo at `http://localhost:9002`; its console is
available at `http://localhost:9003`.

The Payload admin includes a shared Media collection. Upload an image there,
then select it in the Image field on a service, project, or post. Those
images are used on listing cards and detail pages; no generated card patterns
are used as substitutes.

## Docker and CI

Both `your-seamstress` and `your-web-core` are public repositories, so GitHub
Actions minutes are free. GitHub Actions runs checksum verification, typecheck,
lint and tests on every push. A Docker smoke workflow builds the image, starts
and seeds a MongoDB service, runs the container, and verifies the site, admin,
REST API, settings global, sitemap, GraphQL, editor login, an authenticated
write and public cache invalidation. On `main` the smoke test is
required before the image is pushed to GitHub Container Registry or Dokploy is
triggered. See `.github/workflows/` for the workflow details and the same
checks run locally with the commands under [Tests](#tests). The image build
connects to MongoDB through the configured
SSH tunnel; the connection URI and server-side build environment are passed to
BuildKit as a secret rather than Docker build arguments or image environment
variables. The runtime image uses Next.js standalone output, packaging only
traced runtime dependencies and required assets to reduce registry upload size.
It also includes ClamAV and starts clamd on `127.0.0.1:3310` before the app, so
the image works without a separate ClamAV container or Compose file. ClamAV
signatures are downloaded during the image build; if they are unavailable then,
the entrypoint downloads them on first start. Set `CLAMAV_EMBEDDED=false` and
point `CLAMAV_HOST`/`CLAMAV_PORT` at an external clamd to use that instead.

See [CHANGELOG.md](./CHANGELOG.md) for notable changes. Pushes to `main` run
typecheck, lint and tests first. When the Unreleased section has entries, the release job
moves them into a dated version, commits the changelog with `[skip ci]`, and
creates a GitHub Release with those notes. It reads the latest `main`, so if a
push that landed meanwhile already recorded those entries it publishes nothing.
Pull that changelog commit after the deployment.

Configure a `prod` GitHub environment with an `ENV` secret containing a JSON
object of the production environment variables. It must include `NEXT_PUBLIC_SERVER_URL`,
`PAYLOAD_SECRET`, `EMAIL_FROM`, `EMAIL_FROM_NAME`, `SMTP_HOST`, `DATABASE_URI`,
`S3_ACCESS_KEY_ID`, `S3_BUCKET`, `S3_ENDPOINT`, `S3_REGION`,
`S3_SECRET_ACCESS_KEY`,
`SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `CF_ACCESS_CLIENT_ID`,
`CF_ACCESS_CLIENT_SECRET`, `TUNNEL_TARGET_PORT_NETWORK`, and
`DOKPLOY_DEPLOY_URL`. Set `DATABASE_URI` to the MongoDB URI with `[DB_HOST]`
and `[DB_PORT]` placeholders, and set `TUNNEL_TARGET_PORT_NETWORK` to
`container,port,docker-network`. In Dokploy, configure the actual internal
MongoDB URI (without placeholders) and the S3 settings. `S3_ENDPOINT` must be
reachable by both the app server and visitors’ browsers, and the bucket must
allow public reads for the site’s public images. The image starts its own ClamAV
daemon, so `CLAMAV_HOST` and `CLAMAV_PORT` are not required. If you prefer an
external scanner, set `CLAMAV_EMBEDDED=false` and point those variables at it;
form uploads fail closed if the scanner is unavailable.

Deploy the published image directly with the production environment variables
set in Dokploy. The container listens on port 3001 and starts ClamAV itself, so
there is no separate scanner service or Compose file. Authenticate Docker to
GHCR first if the package is private.

## Tests

```bash
pnpm exec tsc --noEmit   # types
pnpm lint                # eslint
pnpm test                # unit and contract tests
pnpm test:e2e            # read-only checks against a running site
```

`test:e2e` reads `robots.txt`, every advertised section and news sitemap, the
full sitemap, the HTML sitemap, the RSS feed and `llms.txt`, then fetches every
indexable URL and checks the 404 routes. It defaults to
`http://127.0.0.1:3001`; set `SITE_URL` to check a preview or production origin.
It never signs in or writes CMS data.

## Documentation

- [Architecture and request flow](./docs/architecture.md) covers routing, CMS
  layers, caching, security boundaries, and verification.
- [Content names and macros](./docs/content-names-and-macros.md) defines the
  site name and legal name, where each belongs, and how tokens and Macro blocks
  are stored and migrated.
- [Coding standards](./docs/coding-standards.md) covers TypeScript, module
  boundaries, migrations, tests, documentation and the review checklist.
- [Temporary core patch](./docs/core-patch.md) explains the pinned core patch,
  how to regenerate it and when to remove it.
- [Social publishing](./docs/social-publishing.md) covers the publishing flow
  and its provider setup.
- [CHANGELOG.md](./CHANGELOG.md) records notable changes and release versions.

## Build

`pnpm build`

A production build reads CMS content to prerender public pages, so the build
environment needs valid Payload and database configuration. Use `pnpm clean` to
remove the generated `.next` directory.
