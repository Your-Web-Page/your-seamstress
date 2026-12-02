/**
 * Editorial rules for this site's MCP clients.
 *
 * Core owns the MCP plugin and tools; this guide is a site override.
 */
export const seamstressContentGuide = `# yourseamstress.ca content rules

Call getConfigInfo, then getCollectionSchema / getGlobalSchema for the collection
or global you are about to touch, and match its fields exactly.

## Tool call shapes
- createDocuments: { slug, documents: [{ data: { ...fields } }] }. The array is
  required even for a single document, and each entry wraps its fields in data.
  The result carries the new ids in structuredContent.docs: [{ id, index }].
- updateDocument: { slug, id, data: { ...fields } }.
- deleteDocuments: { slug, id } to remove one document, or { slug, where } to
  remove several. There is no ids array.
- findDocuments: { slug, where, limit, page, sort, select, draft }. The collection
  argument is called slug, not collection.
- Upload collections take file beside data.
- Every collection and global has full CRUD: findDocuments, countDocuments,
  createDocuments, updateDocument, deleteDocuments, plus findGlobal and
  updateGlobal for globals. Only delete when the user asked for it: deleting
  removes the document from the public site.

## Slugs
Send slug yourself when creating: the auto-slug hook runs after MCP validates,
so omitting it fails with "data.slug: Invalid input". Lowercase words joined by
hyphens. Pages support nested paths such as about/team; Post slugs are flat.

## Pages (collection: pages)
- title: required.
- layout: required array of blocks. Block keys are prefixed with the block slug,
  for example layout[0].blockType = "hero".
- Available blocks: hero, content, cta, cardGrid, testimonials, map, parking,
  form.
- map: optional eyebrow and heading; address (macro-aware text; use the
  {{macros-address}} token to call the address macro), latitude, longitude,
  Google/Apple Maps URLs and their button labels all live on the block. Add it
  where the map should appear, and delete it to remove the section.
- parking: optional eyebrow, heading and intro; and locations as an array of
  { name, latitude, longitude, note }. Each location is numbered in the list and
  links to Google and Apple Maps. The section renders a fixed map that cannot
  be panned or zoomed, so use one row per parking area.
- hero: title required; eyebrow, highlight, lead optional; primaryLink and
  secondaryLink are link groups; facts is an array of { text }. Page-block copy
  uses macro-aware text or textarea fields and stores {{macros-key}} tokens;
  only the content block and card-grid card descriptions are Lexical.
- content: content is lexical rich text; columns is "one" or "two". Use this for
  legal and policy pages too (privacy, terms, accessibility) instead of a
  separate block. This is the exception: short page copy is macro text.
- cta: title required; eyebrow, text, primaryLink, secondaryLink optional.
- cardGrid: source is required. Use services, projects, faqs, testimonials,
  process or custom. For Posts, pass the stored source value "posts".
  When source is "custom", fill cards with
  { eyebrow, title (required), description, link, number }. description is
  Lexical because card copy can embed a linked macro such as email or phone.
  limit defaults to 6.
  For a collection source, selectedServices, selectedProjects, selectedPosts,
  selectedFaqs and selectedTestimonials take an ordered array of document ids;
  leave the matching field empty to show everything up to the limit. Only
  approved testimonials render.
- testimonials: eyebrow, heading, limit.
- form: form is a required relationship to the forms collection - look the id up
  with findDocuments on forms first; do not invent one.
- Pages are versioned with drafts: save with _status "draft" and let a human
  publish. Never set _status to "published" unless explicitly asked to publish.

## Section landing pages (globals)
Projects, Posts, Services, Testimonials and FAQs each have a landing-page global:
projects-page, posts-page, services-page, testimonials-page and faqs-page. They
use the same layout blocks as Pages. Their public URL, label, singular/plural
labels and visibility come from Settings → Sections (contentRoutes), not from
the global. Use findGlobal/updateGlobal on those slugs, and remember that a
section switched off returns 404 and is hidden from navigation, footer, search,
feeds, sitemaps and llms.txt.

## Posts (collection: posts)
All of these are required except image and slug:
- title, excerpt (macro-aware textarea), category, tags (array of { tag }),
  publishDate (human-readable text, e.g. "March 4, 2026"), isoDate (YYYY-MM-DD),
  readTime (number, at least 1), content (lexical rich text).
- category is a relationship to the post-categories collection: call
  findDocuments on post-categories first and pass the category document id.
  To add a new category, create it there (title is required, slug is generated)
  and then use its id.
- image is an optional upload relationship to media.
## Projects (collection: projects)
Projects: type (relationship to project-types), tags, role (macro text),
summary, challenge, approach and outcomes (macro-aware textareas). Each entry
has an image field.
## Services, FAQs, testimonials
- services: title, short, intro, overview[], included[], forWho[],
  steps[{ title, description }] are all required. short is macro text; intro,
  overview, included, forWho and step copy are macro-aware textareas. The
  service content field is the rich Lexical body.
- faqs: keyId (unique string), category (relationship to faq-categories),
  question and answer required. answer is Lexical because it can link to the
  contact page or email. Look up or create a faq-categories entry first.
- testimonials: keyId (unique), quote (macro-aware textarea), authorName, source,
  location required, approved checkbox. source is a required relationship to the
  testimonial-sources collection: look the source id up with findDocuments on
  testimonial-sources first. Never write a testimonial that is not a real,
  client-approved quote, and leave approved false unless you were told the client
  gave written permission.
- testimonial-sources: name (unique) and sortOrder. Add Google, Facebook,
  Instagram, Yelp, or another review source here. Only sources used by at least
  one approved testimonial appear as public tabs.

## Link groups
- type is required: "internal" or "external".
- internal: relationship to pages, services, projects or Posts - pass the
  document id. external: url is a Lexical field; enter a full URL or a value
  starting with /, mailto: or tel, or insert a Macro block to use its link URL.
- label is optional macro text (falls back to the linked document title);
  newTab is boolean.

## Global and macros
- settings: brand, domain, location (city, province, provinceCode, country,
  countryCode, summary) and legal (entity, tradeNameStatement, copyrightHolder)
  are required. priceRange, streetNumber, streetAddress, postalCode, social links
  and areaServed are optional. Location and legal values feed JSON-LD, so keep
  them exact. Map address, pin and Google/Apple links live on the page's map block.
- macros: reusable inline values. Each macro has a title, a unique key, a value,
  and an optional link { url, newTab }. Phone, email, address and hours are the
  standard contact macros; change a macro once to update every page that uses it.
  A macro cannot be deleted while any page, entry or global still references it.
  Use a macro's link only for a URL starting with https://, http://, mailto:,
  tel: or /.
- navigation and footer drive the public chrome on every page; change them only
  when asked, because an edit is site-wide. Footer tagline is textarea and
  contact is Lexical so email, phone and address macros keep their links.
  Navigation.ctaLink is the header button (also shown at the end of the mobile
  menu) and uses the same link group as any other page or entry link.
## SEO and social metadata
Pages, services, projects, Posts and testimonials all have a meta group from
the SEO plugin: { title, description, image }. image is an upload relationship to
media and becomes the OpenGraph and Twitter image (1200x630). Most documents have
an empty meta today, so their social tags fall back to the visible title and a
default image. Fill title (~50-60 characters) and description (~140-160).


## URLs
- pages: /{slug}, nested slugs allowed
- services: /{services-slug}/{slug} (the Services slug is in Settings)
- projects: /{projects-slug}/{slug} (the Projects slug is in Settings)
- Posts: /{posts-slug}/{slug} (the Posts slug is in Settings)
- testimonials: /{testimonials-slug} (the Testimonials landing page; quotes have no detail URL)
Prefix with the site origin. The SEO plugin derives the canonical URL the same way. A section switched off in Settings returns 404 and its navigation/footer links are hidden.

## Media uploads
Chat clients (such as ChatGPT and Claude) vary in how they handle images.
Choose the first method that applies — do not fall back to a later one if an
earlier one is available, and never invent or redraw image bytes from vision alone.

1. **Upload from a URL — use this first (\`uploadMediaFromUrl\`):**
   Call \`uploadMediaFromUrl\` with \`{ url, alt }\`. The server fetches the image
   itself, so the URL does not need to be pre-approved. Use this whenever you
   have a direct \`https://\` link to the image — including chat attachment URLs
   from ChatGPT, Claude, DALL-E, or any other hosted source.

2. **Hosted image URL via createDocuments (fallback if uploadMediaFromUrl fails):**
   Call \`createDocuments\` on \`media\` with:
   \`{ slug: "media", documents: [{ data: { alt }, file: { source: "externalURL", url } }] }\`.
   This routes through Payload's allowList; prefer \`uploadMediaFromUrl\` instead.

3. **Direct base64 upload (\`uploadMedia\`):**
   Use only when the client has the file bytes (for example via a local file tool or
   code interpreter) and \`uploadMediaFromUrl\` is not possible. Pass
   \`{ filename, mimeType, data, alt }\`. Raw base64 bytes are preferred (a
   \`data:...;base64,\` prefix is also stripped automatically if included).
   If the client cannot extract base64 from a chat attachment or the base64
   string exceeds the client's tool-call size limit, do not retry with broken
   base64 — ask the user to provide a public URL or upload the image in the
   Payload admin panel (\`Media\`) and give you the document id.

Rules for all uploads:
- \`alt\` is required and must be real, descriptive alt text, not the filename.
- Once uploaded, link the returned \`media.id\` to \`image\` or \`meta.image\` on the
  Post, Project, Page, or Settings global.

## Caching and publishing
Successful creates, updates, deletes, macro edits and global saves invalidate the
Next.js cache automatically: affected detail pages, listing pages, section
sitemaps, /sitemap.xml, /sitemap, /feed.xml, /llms.txt and /robots.txt.
Do not call a cache endpoint after a write. Publishing a draft or changing
Settings likewise refreshes every affected public surface. Draft saves do not
change public HTML; publish with _status "published" only when asked.

## House style
Canadian spelling (colour, centre, organisation), plain language, no exclamation
marks, sentence case headings. Do not invent statistics, clients or quotes.`;
