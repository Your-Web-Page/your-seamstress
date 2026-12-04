# Coding standards

These conventions apply to new and changed code in this repository. The
architecture guide explains where code belongs; this guide explains how it
should be written.

## TypeScript

- Strict mode is required. Do not weaken `tsconfig.json`.
- Prefer `unknown` at boundaries and narrow it with a type guard. Avoid adding
  `any`; if Payload's dynamic collection/global types force a cast, keep it at
  the Payload call, add a short comment explaining why, and keep the domain
  value typed.
- Type exported data shapes explicitly. Let TypeScript infer local values when
  the inference is obvious.
- Use `undefined` for an absent internal value. Reserve `null` for values the
  CMS or an API actually represents as null.
- Do not use non-null assertions to silence a real optional value. Handle the
  absence, or make the invariant explicit with a guard.
- Prefer small pure functions for transformations. They are easier to test and
  safer to run during startup migrations.

## Naming and comments

- Use names that state the domain concept: `siteName`, `legalName`,
  `legacyBrand`, `migrationPatch`; avoid `data`, `item`, `helper` and `util`
  when a more specific name exists.
- Document exported functions with a short JSDoc block that says what the
  function guarantees. Do not add a comment that merely restates the name or
  the TypeScript signature.
- Comments should explain a constraint, a reason, or a non-obvious ordering
  rule. Examples: why a transaction is disabled, why a fresh read is needed,
  why versions are migrated before the legacy macro is deleted.
- Remove stale comments when behavior changes.

## Module boundaries

- Shared backend behavior belongs in `@your-web-page/yourweb-core`. This site
  keeps its schema, content pack, branded admin pieces, frontend components and
  thin Next bindings.
- Components must not read raw Payload collections. Extend or add a `getCms*`
  helper in core so caching, drafts and mapping stay together.
- Section routes, labels and visibility come from Settings and
  `content-routes.ts`. Never hardcode a configured slug.
- Keep server-only code out of client components. A client component receives
  already-resolved, serializable values.
- Prefer the existing shadcn primitives and design tokens over one-off markup
  or colors.

## CMS fields and content

- Use the narrowest field that supports the content: macro text for plain copy,
  Lexical rich text for inline blocks, and structured blocks for layout.
- New rich-text name references use a Macro block, not a raw token. Plain-text
  fields keep the token because they cannot store blocks. Validation tolerates
  a raw token for legacy content, but do not author one.
- Follow [content names and macros](./content-names-and-macros.md) for the two
  canonical names and their surfaces.
- Do not seed or migrate over owner-edited copy. Match known legacy values and
  leave everything else untouched.

## Startup migrations

- Migrations must be idempotent: a second boot with the same data writes
  nothing and does not create versions.
- Read both published and draft views when the collection supports drafts.
  Deduplicate by id and status because Payload can return the published view for
  a `draft: true` read when no draft exists.
- Page every collection read. A finite `limit` is not proof that the collection
  is complete; treat any failed page as an incomplete pass. This matters most
  when a later step deletes the data the migration replaced.
- Migrate stored versions as well as current documents. A restore must not
  reintroduce a retired macro or an old name.
- Log a failed document and continue with the rest. Do not abort the entire
  startup migration for one bad row, but track that the pass was incomplete.
- Use `disableTransaction: true` only where the migration comment explains the
  validation race it avoids.
- Test current content, drafts, versions, idempotence, the failure path and
  owner-edited copy. If a migration deletes old data, prove the delete is
  skipped when any rewrite fails.

## Tests

- Add or update a focused test when behavior, schema or migration rules change.
  Avoid adding `any` to tests; type the fake at its boundary so a shape drift
  fails the test instead of being silently accepted.
- Tests should name the user-visible outcome, not the implementation detail.
- Prefer table-driven cases for token and block variants.
- Never weaken an assertion, skip a test or add a suppression just to make a
  check pass. Fix the behavior or report the limitation.
- Run the narrowest relevant check while developing, then the full site check
  before finishing.

## Documentation and changelog

- Update the README or `docs/` when a command, route, content rule or invariant
  changes.
- Add user-visible changes under `CHANGELOG.md` → `Unreleased`.
- Keep links relative and verify they point to files that exist.
- A core behavior change needs a changeset in `your-web-core`; a site-only
  change belongs in the site changelog.
- If a temporary package patch is keeping production working, follow
  [the core patch runbook](./core-patch.md), document its removal condition and
  keep the patch reproducible.

## Verification

Run the checks that cover the change:

```bash
pnpm exec tsc --noEmit   # types
pnpm lint                # eslint
pnpm test                # unit and contract tests
pnpm build               # production build; needs CMS/database access
pnpm test:e2e            # read-only checks against a running site
```

For content that is prerendered, a passing unit test is not enough: build with
the configured CMS, start the site, and confirm the rendered HTML. State
plainly what was not checked, especially authenticated admin flows.

## Review checklist

- The change has one clear owner: core, site binding, content seed or frontend.
- No new hardcoded section slug, brand value or repeated content rule.
- Plain text uses tokens; rich text uses Macro blocks.
- Migrations preserve owner edits and cover versions.
- Cache invalidation has a test when a new public data source is added.
- Secrets stay server-side and never enter logs, client components or fixtures.
- Documentation and changelog entries are updated.
- The relevant typecheck, lint, tests and build pass.
