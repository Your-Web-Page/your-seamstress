import { defineTool, mcpPlugin } from '@payloadcms/plugin-mcp';
import type { PayloadRequest } from 'payload';
import { getServerSideURL } from '@/lib/get-url';
import { NewsletterMailer } from '@/lib/newsletter/NewsletterMailer';

/**
 * Instructions MCP clients read before writing content. Kept in one place so the
 * rules that matter to an agent (required fields, allowed select values, draft
 * status) are stated once instead of inferred from a schema dump.
 */
const contentGuide = `# yourwebpage.ca content rules

Call getConfigInfo, then getCollectionSchema / getGlobalSchema for the collection
or global you are about to touch, and match its fields exactly.

## Tool call shapes
- createDocuments: { slug, documents: [{ data: { ...fields } }] }. The array is
  required even for a single document, and each entry wraps its fields in data.
- updateDocument: { slug, id, data: { ...fields } }.
- findDocuments: { slug, where, limit, page, sort, select, draft }. The collection
  argument is called slug, not collection.
- Upload collections take file beside data.

## Slugs
Send slug yourself when creating: the auto-slug hook runs after MCP validates,
so omitting it fails with "data.slug: Invalid input". Lowercase words joined by
hyphens. Pages support nested paths such as about/team; newsletter slugs are flat.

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
- Sending happens through the sendNewsletter tool, only for a published newsletter,
  and it refuses a second send unless resend is true. Never call it unless the user
  explicitly asks to send this newsletter: it emails every subscriber and cannot be
  recalled.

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

## SEO and social metadata
Pages, services, projects, newsletter and testimonials all have a meta group from
the SEO plugin: { title, description, image }. image is an upload relationship to
media and becomes the OpenGraph and Twitter image (1200x630). Most documents have
an empty meta today, so their social tags fall back to the visible title and a
default image. Fill title (~50-60 characters) and description (~140-160).

## URLs
- pages: /{slug}, nested slugs allowed
- services: /services/{slug}
- projects: /our-work/{slug}
- newsletter: /newsletters/{slug}
- testimonials: /testimonials/{slug}
Prefix with the site origin. The SEO plugin derives the canonical URL the same way.

## Media uploads
1. Call getUploadInstructions with { slug: "media", filename, filesize, mimeType }.
   Those are flat arguments, not wrapped in data, and extra keys are rejected.
2. It returns an upload target. Send the bytes to that target, then create the
   media document with file { source: "uploadReference", file: instructions.file }.
   If the client cannot reach that host, use
   file { source: "base64", name, data, mimeType } instead, or
   file { source: "externalURL", url } for an image already hosted online.
The upload target is built from NEXT_PUBLIC_SERVER_URL, so it is a localhost URL in
development; a client outside this machine must use base64 or externalURL.
alt is required and must be real alt text, not the filename.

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
    tools: {
      sendNewsletter: defineTool({
        description:
          'Email one published newsletter to every subscriber with status "subscribed". This sends real email that cannot be recalled: call it only when the user explicitly asks to send this specific newsletter. It refuses drafts, refuses a second send unless resend is true, and stamps lastSentAt on success.',
        annotations: { destructiveHint: true, idempotentHint: false, openWorldHint: false },
        input: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'The newsletter document id.' },
            resend: {
              type: 'boolean',
              description:
                'Send again even though lastSentAt is already set. Only when the user explicitly asks to resend.',
            },
          },
          required: ['id'],
          additionalProperties: false,
        },
      }).handler(async ({ input, req }) => {
        const fail = (text: string) => ({ content: [{ type: 'text' as const, text }], isError: true });
        const id = typeof input.id === 'string' ? input.id.trim() : '';
        if (!id) return fail('A newsletter id is required.');

        const newsletter = await req.payload
          .findByID({
            collection: 'newsletter',
            id,
            depth: 2,
            draft: false,
            overrideAccess: false,
            req,
          })
          .catch(() => null);

        if (!newsletter) return fail(`No newsletter found with id ${id}.`);
        if (newsletter._status !== 'published') {
          return fail('This newsletter is still a draft. Publish it before sending.');
        }
        if (newsletter.lastSentAt && input.resend !== true) {
          return fail(
            `Already sent on ${new Date(newsletter.lastSentAt).toUTCString()}. Pass resend: true only if the user asked to send it again.`,
          );
        }
        if (!process.env.RESEND_API_KEY && !process.env.SMTP_HOST) {
          return fail('No email provider is configured (RESEND_API_KEY or SMTP_HOST).');
        }

        const result = await new NewsletterMailer(req.payload, getServerSideURL()).send(newsletter);

        if (result.sent > 0) {
          await req.payload.update({
            collection: 'newsletter',
            id,
            data: { lastSentAt: new Date().toISOString() },
            overrideAccess: true,
            depth: 0,
          });
        }

        if (result.sent === 0) {
          return fail(
            `Nothing was sent: no subscribers have status "subscribed"${result.failed ? `, and ${result.failed} deliveries failed` : ''}. No email went out and lastSentAt was not stamped. Add or re-subscribe a subscriber, then call sendNewsletter again.`,
          );
        }

        return {
          content: [
            {
              type: 'text' as const,
              text: result.failed
                ? `Sent to ${result.sent} subscribers; ${result.failed} deliveries failed.`
                : `Sent to ${result.sent} subscribers.`,
            },
          ],
          isError: result.failed > 0,
        };
      }),
    },
  });
}
