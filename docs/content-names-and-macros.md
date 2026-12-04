# Content names and macros

Your Seamstress uses three names. They are deliberately different values, and
each one has a defined place on the site.

| Name | Value | Where it appears |
| --- | --- | --- |
| Site name | `Your Seamstress and Embroidery` | About and ordinary page copy, page titles, SEO, structured data, the header link's accessible name |
| Logo name | `Your Seamstress` | The header, mobile drawer and footer wordmark |
| Legal name | `Your Seamstress` | Copyright, Terms, Privacy, home-page script hero |

The names live in three macros:

- `site-name` — the full public name.
- `logo-name` — the wordmark, kept short so the logo stays on one line.
- `legal-name` — the registered legal entity.

The logo name is its own macro rather than a shortened site name: the wordmark
is a design surface, so it can be retitled without renaming the shop or the
legal entity. The layouts resolve it with `getCmsMacros()` and pass it to
`BrandLogo`, which falls back to the seeded logo name when the macro is
missing.

The old `brand` macro is retired. Startup migration moves known references to
one of the two canonical macros. It deletes `brand` only when every current
document and stored-version rewrite reports success; if any pass is incomplete
or deletion fails, it keeps the macro, logs the reason and retries on the next
boot. Do not add new content that points at `brand` or `{{macros-brand}}`.

Core owns token parsing, save validation and cache mechanics. The API contract
is [`your-web-core/docs/macros.md`](https://github.com/Your-Web-Page/your-web-core/blob/main/docs/macros.md);
this guide defines where each site name belongs.

## How a name is stored

The storage form depends on the field type.

### Macro text and textarea fields

Plain-text fields store the token:

```text
{{macros-site-name}}
{{macros-legal-name}}
```

This covers Settings' **Site name**, SEO name, legal entity and copyright
holder, plus macro-aware descriptions and headings. A token
is the only form these fields can hold, so the macro picker is the safe way to
insert it.

The labels in Settings are **Site name** and **Legal name**. The database and
the admin field keep the token; the public site resolves it before rendering.
The macro field's preview resolves the value on demand.

### Lexical rich text

Rich text stores a real inline **Macro** block that points at the macro
document. Validation also accepts a pasted `{{macros-…}}` token in rich text
for legacy and imported content, but do not insert one: a token inside a text
node is not a block and loses the block's picker and relationship behavior.

Older content that contains a text token is upgraded by
`src/content/seed/brand-names.ts`. The migration splits the text node and
creates a Macro block, preserving the words around it. This is why an existing
page can be exported, restored or re-edited without turning the name back into
a Handlebars helper.

### Prefix and suffix copy

A name token can sit inside a larger string, for example a heading. The
migration replaces only the token, preserving the surrounding words. Do not
replace the whole field just to change the name.

## Rendering and updates

Payload stores the macro; the public renderer resolves it. A macro update
therefore reaches every surface that points at that macro, including rich-text
blocks and Settings tokens.

The relevant code paths are:

- `@your-web-page/yourweb-core/lib/macros` — token parsing and rendering.
- `@your-web-page/yourweb-core/cache/cms-cache.ts` — cache tags and
  revalidation plans.
- `src/content/seed/brand-names.ts` — migration and canonical macro setup.
- `src/content/seed/brand-name-versions.ts` — paged version rewrite boundary.
- `src/components/brand/BrandLogo.tsx` — logo-name wordmark shared by the header, mobile drawer and footer.
- `src/components/site-header/SiteHeader.tsx` — the wrapper links and the site-name `aria-label`.

A macro or Settings write clears the pages, section globals and metadata routes
that can contain the value. Core owns the cache tags, timing and save-validation
contract (see the core guide). The site implication is that a name changes in
one macro, not in every page. Core re-reads the committed macro collection
before reporting a reference missing, so a save that commits between validators
is not a false “macro no longer exists” error; a genuinely missing reference
still rejects the save.

## Startup migration

`src/content/seed/brand-names.ts` runs after core's startup migrations and
before the build prerenders. It is idempotent and writes only known legacy
values, so it does not rewrite arbitrary copy the owner has added. Paging and
saving stored versions are isolated in
`src/content/seed/brand-name-versions.ts`.

The migration covers:

- current published documents and their drafts;
- section-page globals and Settings;
- stored page, collection and global versions;
- rich-text tokens, inline Macro blocks, SEO fields, titles and plain text.

The delete is gated on a complete version pass. That keeps a restored revision
from containing a dead macro id. A version API failure is logged and the boot
continues, so treat a `[brand-names] could not read` or `could not update`
message as an incomplete migration and investigate before restoring or
deploying.

`SKIP_BRAND_NAMES_MIGRATION=1` is a local build escape hatch for reading a
deployed database without writing to it. Do not set it in production.

## Adding a name surface

Before shipping a new field or page block:

1. Decide whether it belongs to the site name, the logo name or the legal name.
2. Use a macro-aware field for plain text, or the Macro block for rich text.
3. If the field already exists in deployed content, add an idempotent
   migration rule for current documents and versions.
4. Add a test for the migration and, when the surface is public, a rendered
   check that the token or block resolves.
5. Keep the legal name out of ordinary marketing copy and page titles; core
   already appends the site name to SEO titles.

## Verification

```bash
pnpm exec tsc --noEmit
pnpm lint
pnpm test
```

When changing names or macros, also build with the real CMS database and check:

- `/` — full name in the title, logo name in the header wordmark and the legal name in the script hero;
- `/about` — full site name;
- `/privacy` and `/terms` — legal name in the body and footer;
- Settings — raw tokens in the database, with the field preview resolving on demand;
- MongoDB — no `macros-brand` references and no `brand` macro.
