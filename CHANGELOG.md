# Changelog

Notable changes to this project are documented here. This changelog follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

No unreleased changes yet.

## [1.0.0] - 2026-11-23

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

Update this changelog before a release, adding a dated `## [X.Y.Z]` section for
the version and starting a fresh `## [Unreleased]` list above it. Push a version
tag from the commit containing that changelog update, in the form
`vMAJOR.MINOR.PATCH` (for example, `v1.0.0`), to run validation and publish a
GitHub Release. The release notes come from that version's changelog section,
and the release fails if the section is missing.

[Unreleased]: https://github.com/abdulmalik813/your-web-page/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/abdulmalik813/your-web-page/releases/tag/v1.0.0
