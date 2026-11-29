/** Module for mcp (payload/plugins/mcp.ts). */
import { defineTool, mcpPlugin } from '@payloadcms/plugin-mcp';
import type { PayloadRequest } from 'payload';
import { getServerSideURL } from '@/lib/http/get-url';
import { PostMailer } from '@/lib/posts/PostMailer';

/**
 * Instructions MCP clients read before writing content. Kept in one place so the
 * rules that matter to an agent (required fields, allowed select values, draft
 * status) are stated once instead of inferred from a schema dump.
 */
const contentGuide = `# yourseamstress.ca content rules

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
- map: optional eyebrow and heading; address (a Lexical field that can call the
  address macro), latitude, longitude, Google/Apple Maps URLs and their button
  labels all live on the block. Add it where the map should appear, and delete it
  to remove the section.
- parking: optional eyebrow, heading and intro; and locations as an array of
  { name, latitude, longitude, note }. Each location is numbered in the list and
  links to Google and Apple Maps. The section renders a fixed map that cannot
  be panned or zoomed, so use one row per parking area.
- hero: title required; eyebrow, highlight, lead optional; primaryLink and
  secondaryLink are link groups; facts is an array of { text }. Editorial copy
  fields in page blocks are Lexical rich text.
- content: content is lexical rich text; columns is "one" or "two". Use this for
  legal and policy pages too (privacy, terms, accessibility) instead of a
  separate block.
- cta: title required; eyebrow, text, primaryLink, secondaryLink optional.
- cardGrid: source is required. Use services, projects, faqs, testimonials,
  process or custom. For Posts, pass the stored source value "posts".
  When source is "custom", fill cards with
  { eyebrow, title (required), description, link, number }. limit defaults to 6.
  For a collection source, selectedServices, selectedProjects, selectedPosts,
  selectedFaqs and selectedTestimonials take an ordered array of document ids;
  leave the matching field empty to show everything up to the limit. Only
  approved testimonials render.
- testimonials: eyebrow, heading, limit.
- form: form is a required relationship to the forms collection - look the id up
  with findDocuments on forms first; do not invent one.
- Pages are versioned with drafts: save with _status "draft" and let a human
  publish. Never set _status to "published" unless explicitly asked to publish.

## Posts (collection: posts)
All of these are required except image and slug:
- title, excerpt (Lexical rich text), category, tags (array of { tag }), publishDate
  (human-readable text, e.g. "March 4, 2026"), isoDate (YYYY-MM-DD),
  readTime (number, at least 1), content (lexical rich text).
- category is a relationship to the post-categories collection: call
  findDocuments on post-categories first and pass the category document id.
  To add a new category, create it there (title is required, slug is generated)
  and then use its id.
- image is an optional upload relationship to media.
- Sending happens through the sendPost tool, only for a published Post,
  and it refuses a second send unless resend is true. Never call it unless the user
  explicitly asks to send this Post: it emails every subscriber and cannot be
  recalled.

## Services, projects, FAQs, testimonials
- services: title, short, intro, overview[], included[], forWho[],
  steps[{ title, description }] are all required. short, overview,
  included, forWho and step copy are Lexical rich text.
- projects: title, type, tags[{ tag }], role, summary, challenge, approach,
  outcomes[] are required. role and outcomes are Lexical rich text. type is a
  required relationship to the project-types collection: look the type id up
  with findDocuments on project-types first. The seeded types are Tailoring and
  Embroidery; add rows there to extend the gallery filter.
- faqs: keyId (unique string), groupTitle, question, answer required. groupTitle
  must be one of: General, Tailoring, Embroidery.
- testimonials: keyId (unique), quote (Lexical rich text), authorName, source,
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
- label is optional (falls back to the linked document title); newTab is boolean.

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
  when asked, because an edit is site-wide. Navigation.ctaLink is the header
  button (also shown at the end of the mobile menu) and uses the same link group
  as any other page or entry link.

## SEO and social metadata
Pages, services, projects, Posts and testimonials all have a meta group from
the SEO plugin: { title, description, image }. image is an upload relationship to
media and becomes the OpenGraph and Twitter image (1200x630). Most documents have
an empty meta today, so their social tags fall back to the visible title and a
default image. Fill title (~50-60 characters) and description (~140-160).

## URLs
- pages: /{slug}, nested slugs allowed
- services: /services/{slug}
- projects: /{projects-slug}/{slug} (the Projects section URL segment is in Settings)
- Posts: /{posts-slug}/{slug} (the posts URL segment is in Settings)
- testimonials: /testimonials/{slug}
Prefix with the site origin. The SEO plugin derives the canonical URL the same way.

## Media uploads
Use uploadMedia with filename, mimeType, alt and the raw base64 bytes for local
images. This completes the upload in one tool call and does not require an HTTP
PUT action or getUploadInstructions. For images already hosted online, use
createDocuments with file { source: "externalURL", url }. If using the staged
upload flow, call getUploadInstructions, send bytes to its returned request, then
create the media document with file { source: "uploadReference", file:
instructions.file }. Staged upload targets use NEXT_PUBLIC_SERVER_URL, which may
be a localhost URL in development.
alt is required and must be real alt text, not the filename.

## House style
Canadian spelling (colour, centre, organisation), plain language, no exclamation
marks, sentence case headings. Do not invent statistics, clients or quotes.`;

/** createMcpPlugin. */
export function createMcpPlugin() {
  return mcpPlugin({
    mcp: {
      serverOptions: {
        serverInfo: { name: 'yourseamstress.ca CMS', version: '1.0.0' },
      },
    },
    collections: {
      pages: {
        description:
          'Website pages: title, slug, SEO, and a layout array of hero/content/cta/cardGrid/testimonials/form blocks. Drafts are versioned.',

      },
      posts: {
        description:
          'Posts: title, excerpt, category, tags, publishDate/isoDate, readTime and lexical rich-text content. Drafts and scheduled publish are supported.',

      },
      services: {
        description:
          'Service detail pages: short summary, meta description, intro, overview, what is included, who it is for, and numbered steps.',

      },
      projects: {
        description:
          'Gallery entries: type (relationship to project-types), tags, role, summary, challenge, approach and outcomes.',

      },
      'project-types': {
        description:
          'Project types: title, slug and sortOrder. Projects reference a type; add rows here to extend the type filter on the gallery page.',
      },
      macros: {
        description:
          'Reusable inline values: title, unique key, value and optional link { url, newTab }. Contact details live here; a macro is protected from deletion while content references it.',
      },
      faqs: {
        description:
          'FAQ entries with a unique keyId, a groupTitle, question, answer and a featuredOnHome flag. Feeds the FAQ page and FAQPage JSON-LD.',

      },
      testimonials: {
        description:
          'Client quotes. Only entries with approved checked appear publicly; never invent quotes.',

      },
      'testimonial-sources': {
        description:
          'Review sources such as Google, Facebook, Instagram and Yelp, with a sortOrder that controls the public tab order.',
      },
      media: {
        description:
          'Image library with required alt text and optional licence metadata. Use uploadMedia with base64 image bytes for a direct upload without HTTP PUT; use getUploadInstructions only when you can send its HTTP request.',

      },
      'post-categories': {
        description:
          'Post categories: title, slug and sortOrder. Posts reference a category; add rows here to extend the category filter on the posts page.',
      },
      subscribers: {
        description:
          'Post subscribers: email, status (subscribed or unsubscribed) and a hidden unsubscribe token. Only add an email address the user has given you.',
      },
      users: {
        description:
          'CMS users who can sign in to the admin panel. Creating one needs an email and password; treat every user as an administrator.',
      },
      forms: {
        description:
          'Form definitions used by the form block on pages: title, fields, notification emails and confirmation behaviour. Create or edit a form here, then reference its id from a page block.',

      },
    },
    globals: {
      settings: {
        description:
          'Site-wide settings: brand, structured location, price range, legal entity and social profiles. Contact details and the displayed postal address live in Macros; the map address, pin and Google/Apple links live on each page\'s map block. These values feed the Organization JSON-LD.',
      },
      navigation: {
        description: 'Header navigation: items with links, optional dropdown children and dropdown copy.',
      },
      footer: {
        description:
          'Footer tagline, link columns and the small bottom links (Accessibility, Sitemap) shown on every page.',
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
        title: 'Index of pages and Posts',
        description:
          'Live list of every page and Post (id, title, slug, status, last updated) so you can pick the right document to edit.',
        uri: 'payload://content-index',
        mimeType: 'application/json',
        handler: async ({ req }: { req: PayloadRequest }) => {
          const [pages, posts] = await Promise.all([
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
              collection: 'posts',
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
                  { pages: pages.docs, posts: posts.docs },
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
      uploadMedia: defineTool({
        description:
          'Upload an image directly to the media collection from base64-encoded bytes. Use this when the client cannot send an HTTP PUT request; no upload instructions or separate binary-transfer action is needed.',
        annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false },
        input: {
          type: 'object',
          properties: {
            filename: { type: 'string', description: 'The image filename, including its extension.' },
            mimeType: { type: 'string', description: 'The image MIME type, for example image/png.' },
            data: {
              type: 'string',
              description: 'The raw base64-encoded image bytes, without a data URL prefix.',
            },
            alt: { type: 'string', description: 'Accurate, concise alt text describing the image.' },
          },
          required: ['filename', 'mimeType', 'data', 'alt'],
          additionalProperties: false,
        },
      }).handler(async ({ input, req, authorizedMCP }) => {
        const fail = (text: string) => ({
          content: [{ type: 'text' as const, text }],
          isError: true,
        });
        const filename = typeof input.filename === 'string' ? input.filename.trim() : '';
        const mimeType = typeof input.mimeType === 'string' ? input.mimeType.trim() : '';
        const alt = typeof input.alt === 'string' ? input.alt.trim() : '';
        const encodedData = typeof input.data === 'string' ? input.data.replace(/\s/g, '') : '';

        if (!filename) return fail('An image filename is required.');
        if (!alt) return fail('Alt text is required.');
        if (!/^image\/[!#$%&'*+.^`|~\w-]+$/i.test(mimeType)) {
          return fail('mimeType must be an image MIME type, for example image/png.');
        }
        if (
          !encodedData ||
          !/^[a-z0-9+/]*={0,2}$/i.test(encodedData) ||
          encodedData.length % 4 === 1 ||
          (encodedData.endsWith('=') && encodedData.length % 4 !== 0)
        ) {
          return fail('data must contain valid base64-encoded image bytes without a data URL prefix.');
        }

        const paddingLength = encodedData.endsWith('==') ? 2 : encodedData.endsWith('=') ? 1 : 0;
        const decodedSize = Math.floor((encodedData.length * 3) / 4) - paddingLength;
        if (decodedSize === 0) return fail('The image data cannot be empty.');
        const maxFileSize = req.payload.config.upload.limits?.fileSize;
        if (maxFileSize !== undefined && Number.isFinite(maxFileSize) && decodedSize > maxFileSize) {
          return fail(`The image exceeds the ${maxFileSize} byte upload limit.`);
        }

        const data = Buffer.from(encodedData, 'base64');
        if (
          data.length !== decodedSize ||
          data.toString('base64').replace(/=+$/, '') !== encodedData.replace(/=+$/, '')
        ) {
          return fail('data must contain valid base64-encoded image bytes.');
        }

        const media = await req.payload.create({
          collection: 'media',
          data: { alt },
          file: { name: filename, data, mimetype: mimeType, size: data.length },
          overrideAccess: authorizedMCP.overrideAccess,
          req,
          depth: 0,
        });

        return {
          content: [
            {
              type: 'text' as const,
              text: `Uploaded image "${filename}" as media document ${media.id}.`,
            },
          ],
          structuredContent: { id: media.id, filename: media.filename, alt: media.alt },
        };
      }),
      sendPost: defineTool({
        description:
          'Email one published Post to every subscriber with status "subscribed". This sends real email that cannot be recalled: call it only when the user explicitly asks to send this specific Post. It refuses drafts, refuses a second send unless resend is true, and stamps lastSentAt on success.',
        annotations: { destructiveHint: true, idempotentHint: false, openWorldHint: false },
        input: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'The Post document id.' },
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
        if (!id) return fail('A Post id is required.');

        const posts = await req.payload
          .findByID({
            collection: 'posts',
            id,
            depth: 2,
            draft: false,
            overrideAccess: false,
            req,
          })
          .catch(() => null);

        if (!posts) return fail(`No Post found with id ${id}.`);
        if (posts._status !== 'published') {
          return fail('This Post is still a draft. Publish it before sending.');
        }
        if (posts.lastSentAt && input.resend !== true) {
          return fail(
            `Already sent on ${new Date(posts.lastSentAt).toUTCString()}. Pass resend: true only if the user asked to send it again.`,
          );
        }
        if (!process.env.SMTP_HOST) {
          return fail('No email provider is configured (SMTP_HOST).');
        }

        const result = await new PostMailer(req.payload, getServerSideURL()).send(posts);

        if (result.sent > 0) {
          await req.payload.update({
            collection: 'posts',
            id,
            data: { lastSentAt: new Date().toISOString() },
            overrideAccess: true,
            depth: 0,
          });
        }

        if (result.sent === 0) {
          return fail(
            `Nothing was sent: no subscribers have status "subscribed"${result.failed ? `, and ${result.failed} deliveries failed` : ''}. No email went out and lastSentAt was not stamped. Add or re-subscribe a subscriber, then call sendPost again.`,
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
