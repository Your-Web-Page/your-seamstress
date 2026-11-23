# Changelog

Notable changes to this project are documented here. This changelog follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses dated
versions.

## [Unreleased]

No unreleased changes yet.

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

[Unreleased]: https://github.com/abdulmalik813/your-web-page/compare/2026.11.23.1...HEAD
[2026.11.23.1]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.1
[2026.11.23.0]: https://github.com/abdulmalik813/your-web-page/releases/tag/2026.11.23.0
