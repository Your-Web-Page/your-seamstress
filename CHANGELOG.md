# Changelog

Notable changes to this project are documented here. This changelog follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses dated
versions.

## [Unreleased]

No unreleased changes yet.

## [2026.11.23.15] - 2026-11-23

### Fixed

- Newsletter archives are ordered strictly by publication date, newest first
  (`isoDate`, then creation time). A newly published issue appears on the first
  page of `/newsletters`, in the home page's reading block and at the top of the
  RSS feed, and an older post can no longer outrank a newer one published the
  same day.

### Changed

- Removed the manual `sortOrder` field from newsletters. Existing values remain
  in the database but are no longer read or shown in the admin.

## [2026.11.23.14] - 2026-11-23

### Fixed

- Newsletter archives are ordered by publication date, newest first. A newly
  published issue now appears on the first page of `/newsletters`, in the home
  page's reading block and at the top of the RSS feed instead of following the
  manual `sortOrder` value to the end of the list.
- Renaming a newsletter category now also clears the cached newsletter
  documents, so category labels update immediately instead of after the
  five-minute TTL.

## [2026.11.23.13] - 2026-11-23

### Added

- Services now have a rich text field (`content`) with the full editor, so links,
  lists, headings and quotes can be added to a service page. It renders below the
  overview section, and the seed fills it for every service.

## [2026.11.23.12] - 2026-11-23

### Fixed

- Generated social metadata now carries the company name (`Page | Your Web Page`
  in `og:title`, `twitter:title`, and `og:site_name`), matching the browser tab
  title instead of shipping the bare page name.

- The SEO plugin's generated title now returns `Page | Your Web Page` too: the
  editor's Auto button and `/api/plugin-seo/generate-title` read the brand from
  Settings and append it once.

## [2026.11.23.11] - 2026-11-23

### Changed

- The admin panel now shows the site's own favicon in the browser tab instead of
  Payload's default dark and light icons.
- The README introduces Your Web Page and what the site includes instead of the
  AI Studio starter text.

## [2026.11.23.10] - 2026-11-23

### Fixed

- Production image builds no longer lose their database tunnel partway through:
  CI keeps the tunnel in a detached, self-reconnecting process and re-checks
  reachability right before building, so prerendering can read CMS content.

## [2026.11.23.9] - 2026-11-23

### Changed

- The MCP content guide now states the exact `deleteDocuments` shape
  (`{ slug, id }` or `{ slug, where }`, no `ids` array) and that
  `createDocuments` returns the new ids in `structuredContent.docs`.

## [2026.11.23.8] - 2026-11-23

### Changed

- The admin panel and login screen now use the Your Web Page wordmark instead
  of the Payload logo, the sidebar carries the brand above the nav links, and
  the browser title reads "Your Web Page CMS".

## [2026.11.23.7] - 2026-11-23

### Fixed

- Media URLs that already carry a query string (the S3 `prefix` parameter) keep
  it when the version marker is added, instead of being corrupted into a 403.
  Cached images therefore load after every save.
- Images uploaded under a development origin are served from the site's own
  origin in production, both on pages and in the sitemap.
- Per-slug CMS reads (pages and detail pages) share one cache wrapper instead of
  creating a new one on every request.
- Editing an image now clears the cached pages that display it, not only the
  collection data.

### Changed

- Added regression tests for media URL versioning and origin normalisation.

## [2026.11.23.6] - 2026-11-23

### Fixed

- Deleting a service, project, page, newsletter, FAQ, testimonial or image now
  clears the whole prerendered route cache. The deleted document disappears
  from its detail page, every listing, the RSS feed and the sitemap on the next
  request, including when it is still cached under an old slug.

## [2026.11.23.5] - 2026-11-23

### Fixed

- The 404 page now has a real `h1` and a `noindex` robots directive, so it is
  announced correctly by assistive technology and stays out of search results.
- Service, project and newsletter hero images load with `priority`, removing the
  lazy-loading delay on the largest image on those pages.

## [2026.11.23.4] - 2026-11-23

### Fixed

- Unpublishing a page, service, project, FAQ or testimonial now removes it from
  the public site right away: public reads only include published documents,
  and the existing cache hooks still expire the affected pages.
- Deleting a service, project, newsletter or page clears every cached page under
  its route, including old URLs left by renamed slugs, so the deleted page
  returns 404 immediately instead of being served from the route cache.
- Seeded FAQs are created as published, like the other seeded collections.

## [2026.11.23.3] - 2026-11-23

### Fixed

- `next build` no longer fails while prerendering newsletter pages and
  `/feed.xml` when the database still stores legacy category names: the
  migration now runs from Payload's `onInit`, before build-time queries resolve
  the category relationship, and tolerates concurrent build workers.

## [2026.11.23.2] - 2026-11-23

### Added

- Newsletter categories are now their own Payload collection, so editors can
  add, rename and reorder the categories newsletter issues use and the
  `/newsletters` filter shows; existing select values are migrated
  automatically the next time the server boots.
- Testimonials, FAQ, projects and services pages show an empty state ("No
  testimonials yet", "No FAQs yet", "No projects yet", "No services yet") when
  their collection has nothing published, while other pages stay silent.

### Changed

- Public CMS pages stay prerendered with the five-minute ISR cache, and a save
  revalidates only the pages that show the changed collection: the listing
  page, the edited document's own page, and every other page whose layout uses
  that collection (found from the page blocks), so the next visit is fresh.
- CMS writes expire their collection cache tags immediately, and the admin
  "Bust All Cache" button stays for a manual full refresh.
- Approved testimonials are listed newest first, so a newly approved quote
  appears on `/testimonials` and in the home page block.
- MCP can now create, update and delete every collection and global, with
  descriptions for newsletter categories, subscribers, users and forms, and a
  content guide that documents the full CRUD toolset.
- Seeding creates newsletter categories, reports them in the seed status and
  admin banner, and publishes seeded services, projects and testimonials.

### Fixed

- Published content no longer needs a manual reload: the first visit after a
  save shows the new testimonial, FAQ, project or service while pages stay
  cached.
- Newsletter issues that still stored a category name from the old select field
  broke relationship reads (Cast to ObjectId failed); they are linked to
  category documents at startup and by the migration script.

## [2026.11.23.1] - 2026-11-23

### Changed

- Newsletters are sent over SMTP when `SMTP_HOST` is configured, taking
  priority over Resend, and subscriber replies now go to the contact email
  configured in Settings instead of the sending mailbox.

## [2026.11.23.0] - 2026-11-23

### Added

- Built a Next.js website backed by Payload CMS for managing pages, services,
  projects, testimonials, FAQs, site settings, and media.
- Added newsletter publishing, subscription and unsubscribe flows, and email
  handling for forms and campaigns.
- Added draft previews, editor tools, and cache invalidation for published CMS
  changes.
- Added search-engine metadata, structured data, RSS and sitemap feeds, and
  crawler-facing content routes.
- Added local Docker-based development services and a GitHub Actions pipeline
  for linting, tests, container publishing, and production deployment.
- Automated releases: a push to `main` that adds entries here tags the commit,
  publishes a GitHub Release with those entries, and records the version below.

### Changed

- Improved site responsiveness, accessibility, and performance, including
  reduced motion and more efficient public-site caching.
- Expanded CMS and MCP workflows for managing media and sending newsletters.
- Upgraded the GitHub Actions workflow to `actions/setup-node` v7 and
  `pnpm/action-setup` v6, which run on Node.js 24 instead of the retired Node.js
  20 runtime.

### Fixed

- Newsletter articles now carry their author in article metadata, structured
  data and RSS items, falling back to the publication name when an article has
  no author.

## Releasing

Releases are automatic. Describe what changed under `## [Unreleased]` and push
to `main`: when that section has entries, CI validates the code, tags the commit
with a `YEAR.MONTH.DAY.ITERATION` version such as `2026.11.23.0` (the iteration
counts up within a day), publishes a GitHub Release whose notes are those
entries, then rewrites this file with the released version section and a fresh
`## [Unreleased]` list.

Pushes with no unreleased entries publish nothing, including the changelog
commit CI makes itself.

[Unreleased]: https://github.com/abdulmalik813/your-web-page/compare/2026.11.23.15...HEAD
[2026.11.23.15]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.15
[2026.11.23.14]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.14
[2026.11.23.13]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.13
[2026.11.23.12]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.12
[2026.11.23.11]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.11
[2026.11.23.10]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.10
[2026.11.23.9]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.9
[2026.11.23.8]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.8
[2026.11.23.7]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.7
[2026.11.23.6]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.6
[2026.11.23.5]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.5
[2026.11.23.4]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.4
[2026.11.23.3]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.3
[2026.11.23.2]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.2
[2026.11.23.1]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.1
[2026.11.23.0]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.0
