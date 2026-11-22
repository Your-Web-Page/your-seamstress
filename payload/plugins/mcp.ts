import { mcpPlugin } from '@payloadcms/plugin-mcp';
import type { PayloadRequest } from 'payload';

/**
 * Instructions MCP clients read before writing content. Kept in one place so the
 * rules that matter to an agent (required fields, allowed select values, draft
 * status) are stated once instead of inferred from a schema dump.
 */
const contentGuide = `# yourwebpage.ca content rules

Call getConfigInfo, then getCollectionSchema / getGlobalSchema for the collection
or global you are about to touch, and match its fields exactly. Slugs are generated
from the title by a beforeValidate hook, so omit slug unless you are correcting it
(pages support nested paths such as about/team; newsletter slugs are flat).

## Pages (collection: pages)
- title: required.
- layout: required array of blocks. Block keys are prefixed with the block slug,
  for example layout[0].blockType = "hero".
- Available blocks: hero, content, cta, cardGrid, testimonials, form, legal.
- hero: title required; eyebrow, highlight, lead optional; primaryLink and
  secondaryLink are link groups; facts is an array of { text }.
- content: content is lexical rich text; columns is "one" or "two".
- cta: title required; eyebrow, text, primaryLink, secondaryLink optional.
- cardGrid: source is required and must be one of services, projects, newsletter,
  faqs, testimonials, process, custom. When source is "custom", fill cards with
  { eyebrow, title (required), description, link, number }. limit defaults to 6.
- testimonials: eyebrow, heading, limit.
- form: form is a required relationship to the forms collection — look the id up
  with findDocuments on forms first; do not invent one.
- legal: sections is required, each { heading (required), paragraphs[],
  bullets[] }.
- Pages are versioned with drafts: save with _status "draft" and let a human
  publish. Never set _status to "published" unless explicitly asked to publish.

## Newsletter (collection: newsletter)
All of these are required except image, sortOrder and slug:
- title, excerpt (textarea), category, tags (array of { tag }), publishDate
  (human-readable text, e.g. "March 4, 2026"), isoDate (YYYY-MM-DD),
  readTime (number, at least 1), content (lexical rich text).
- category must be one of: Guide, Checklist, Tutorial, Case Study, Notes.
- image is an optional upload relationship to media.
- Sending is a dashboard action, not an MCP tool. Create and update drafts only.

## Services, projects, FAQs, testimonials
- services: title, short, metaDescription, intro, overview[], included[],
  forWho[], steps[{ title, description }] are all required.
- projects: title, type, tags[{ tag }], role, summary, challenge, approach,
  outcomes[] are required. type must be Website, Software or SaaS.
- faqs: keyId (unique string), groupTitle, question, answer required. groupTitle
  must be one of: Getting started, Working with us from anywhere, Building your
  site, After launch.
- testimonials: keyId (unique), quote, authorName, roleAndCompany, location
  required, approved checkbox. Never write a testimonial that is not a real,
  client-approved quote, and leave approved false unless you were told the client
  gave written permission.

## Link groups
- type is required: "internal" or "external".
- internal: relationship to pages, services, projects or newsletter — pass the
  document id. external: url must be a full URL or start with /, mailto: or tel:.
- label is optional (falls back to the linked document title); newTab is boolean.

## Globals
- settings: brand, shortMark, domain, email, phone, phoneHref, schemaTelephone,
  location (city, province, provinceCode, country, countryCode, summary),
  legal (entity, tradeNameStatement, copyrightHolder) are required. priceRange,
  streetNumber, streetAddress, postalCode, social links and areaServed are
  optional. Location and legal values feed JSON-LD, so keep them exact.
- navigation and footer drive the public chrome on every page; change them only
  when asked, because an edit is site-wide.

## House style
Canadian spelling (colour, centre, organisation), plain language, no exclamation
marks, sentence case headings. Do not invent statistics, clients or quotes.`;

export function createMcpPlugin() {
  return mcpPlugin({
    mcp: {
      serverOptions: {
        serverInfo: { name: 'yourwebpage.ca CMS', version: '1.0.0' },
      },
    },
    collections: {
      pages: {
        description:
          'Website pages: title, slug, SEO, and a layout array of hero/content/cta/cardGrid/testimonials/form/legal blocks. Drafts are versioned.',
        tools: { delete: false },
      },
      newsletter: {
        description:
          'Newsletter issues: title, excerpt, category, tags, publishDate/isoDate, readTime and lexical rich-text content. Drafts and scheduled publish are supported.',
        tools: { delete: false },
      },
      services: {
        description:
          'Service detail pages: short summary, meta description, intro, overview, what is included, who it is for, and numbered steps.',
        tools: { delete: false },
      },
      projects: {
        description:
          'Case studies / our-work entries: type (Website, Software, SaaS), tags, role, summary, challenge, approach and outcomes.',
        tools: { delete: false },
      },
      faqs: {
        description:
          'FAQ entries with a unique keyId, a groupTitle, question, answer and a featuredOnHome flag. Feeds the FAQ page and FAQPage JSON-LD.',
        tools: { delete: false },
      },
      testimonials: {
        description:
          'Client quotes. Only entries with approved checked appear publicly; never invent quotes.',
        tools: { delete: false },
      },
      media: {
        description:
          'Image library with alt text and licence metadata. Use getUploadInstructions before uploading.',
        tools: { delete: false },
      },
      forms: {
        description:
          'Form definitions referenced by the form block on pages. Read-only: find an id here, then reference it from a page block.',
        tools: { create: false, update: false, delete: false },
      },
    },
    globals: {
      settings: {
        description:
          'Site-wide settings: brand, contact details, postal address, price range, legal entity and social profiles. These values feed the Organization JSON-LD.',
      },
      navigation: {
        description: 'Header navigation: items with links, optional dropdown children and dropdown copy.',
      },
      footer: {
        description: 'Footer tagline and link columns shown on every page.',
      },
    },
    resources: {
      contentGuide: {
        title: 'Content model and house rules',
        description:
          'Read before creating or editing anything: required fields per collection, allowed select values, draft rules and tone.',
        uri: 'payload://content-guide',
        mimeType: 'text/markdown',
        handler: () => ({
          contents: [{ uri: 'payload://content-guide', text: contentGuide }],
        }),
      },
      contentIndex: {
        title: 'Index of pages and newsletters',
        description:
          'Live list of every page and newsletter (id, title, slug, status, last updated) so you can pick the right document to edit.',
        uri: 'payload://content-index',
        mimeType: 'application/json',
        handler: async ({ req }: { req: PayloadRequest }) => {
          const [pages, newsletters] = await Promise.all([
            req.payload.find({
              collection: 'pages',
              limit: 200,
              depth: 0,
              draft: true,
              sort: '-updatedAt',
              select: { title: true, slug: true, _status: true, updatedAt: true },
              overrideAccess: false,
              req,
            }),
            req.payload.find({
              collection: 'newsletter',
              limit: 200,
              depth: 0,
              draft: true,
              sort: '-updatedAt',
              select: { title: true, slug: true, _status: true, updatedAt: true },
              overrideAccess: false,
              req,
            }),
          ]);

          return {
            contents: [
              {
                uri: 'payload://content-index',
                mimeType: 'application/json',
                text: JSON.stringify(
                  { pages: pages.docs, newsletter: newsletters.docs },
                  null,
                  2,
                ),
              },
            ],
          };
        },
      },
    },
  });
}
