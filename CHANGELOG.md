# Changelog

Notable changes to this project are documented here. This changelog follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses dated
versions.

## [Unreleased]

No unreleased changes yet.

## [2026.11.29.1] - 2026-11-29

### Added

- **Form email `includeAttachments` checkbox** — added an `Attach uploaded files` (`includeAttachments`) checkbox to each email entry in Forms (`src/payload/plugins/formBuilder.ts`) and updated `FormEmailService` to attach uploaded files only to emails with `includeAttachments` checked rather than inferring from the recipient address.
- **Instagram JPEG conversion endpoint** — added `GET /api/socials/instagram-image?id=<mediaId>` using `sharp` to convert non-JPEG uploads (e.g. PNG, WebP) and out-of-range aspect ratios into Instagram-compliant JPEGs automatically when publishing Projects or Posts to Instagram.
- **MCP `publishToSocial` tool** — agents can now publish a Post (Thread) or Gallery entry to Facebook, Instagram or Google Business Profile directly via MCP, using `loadEntry` + `publishSocialEntry` from `publish-request.ts`. No HTTP round-trip or origin check required.
- **MCP `socialStatus` resource** — live JSON snapshot of all channel connection states (Facebook, Instagram, Google Business Profile, email) exposed as a `payload://social-status` MCP resource alongside the existing `contentGuide` and `contentIndex`.
- **MCP `contentIndex` extended** — now includes Gallery entries (`projects`) with per-entry social publish timestamps in addition to pages and posts.
- **Exported `loadEntry`, `isSocialPublishChannel`** from `src/lib/socials/publish-request.ts` so they can be called from outside the HTTP handler without duplicating validation logic.
- **Projects collection** — added `googleProfilePostId` and `googleProfilePublishedAt` hidden fields (parity with Posts); were present in `payload-types.ts` but missing from the collection config.

### Changed

- **MCP collection descriptions** updated for all collections and globals to document publishing behaviour, image fallback chain, platform-specific API shapes (Facebook Graph, Instagram two-step container, Google Business Profile `/localPosts` vs `/media`), the `sendPost` email flow, and how status is received from `GET /api/socials/status`.
- **MCP media upload guidance** — documented all three upload paths (`externalURL`, `uploadMedia` base64, and `getUploadInstructions` staged HTTP PUT) in `contentGuide`, `media`, and `uploadMedia` descriptions for clients like ChatGPT and Claude, and updated `uploadMedia` to strip an optional `data:...;base64,` prefix.
- **Seed threads** (`src/payload/seed/posts.ts`) replaced entirely with 9 high-quality, original articles across four categories: Alterations (fittings, trying on clothes, letting out/taking in), Embroidery (thread types, thread colours, digitising, workwear orders), and Care (embroidered garments, wool and tailored pieces).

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

- Launched the Your Seamstress site on Next.js 16 and Payload 4, with CMS-managed Home, About, Our Process, Visit, Testimonials, Services, Gallery, Posts, FAQ, Contact, Privacy, and Terms pages.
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
- Improved testimonials and gallery pagination, unified card styling, and replaced the contact map.
- Updated email sender formatting and normalized punctuation across the site.
- Refined desktop and mobile navigation styling and animations.

### Fixed

- Corrected the About page timeline and the shop naming used across the site.

[Unreleased]: https://github.com/abdulmalik813/your-seamstress/compare/2026.11.29.1...HEAD
[2026.11.29.1]: https://github.com/abdulmalik813/your-seamstress/releases/tag/2026.11.29.1
[2026.11.29.0]: https://github.com/abdulmalik813/your-seamstress/releases/tag/2026.11.29.0
[2026.11.27.0]: https://github.com/abdulmalik813/your-seamstress/releases/tag/2026.11.27.0
[2026.11.26.2]: https://github.com/abdulmalik813/your-seamstress/releases/tag/2026.11.26.2
[2026.11.26.1]: https://github.com/abdulmalik813/your-seamstress/releases/tag/2026.11.26.1
[2026.11.26.0]: https://github.com/abdulmalik813/your-seamstress/releases/tag/2026.11.26.0
