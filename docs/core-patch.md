# Temporary core patch

The site pins `@your-web-page/yourweb-core@0.33.2` and applies a pnpm patch
until a core release contains the macro save and cache fixes. The patch is a
delivery bridge, not a second copy of core.

## What it touches

`patches/@your-web-page__yourweb-core@0.33.2.patch` changes six compiled
files in the installed package:

- `dist/cache/cms-cache.js` — post-commit macro/global refresh passes.
- `dist/lib/macros/validation.js` — relationship wrappers and fresh reads.
- `dist/lib/http/routes/newsletter.js` — the confirmation email resolves the
  site brand's macro token before sending, and the confirmation and unsubscribe
  pages name the list from the feed section's Settings label instead of a
  hardcoded word. The unsubscribe result pages say "these emails" rather than
  naming the list.
- `dist/payload/collections/Macros.js` — post-commit macro invalidation.
- `dist/payload/components/admin/MacroTextField.js` — uncached, fresh picker.
- `dist/payload/globals/Settings.js` — Site name / Legal name labels.

The source fixes and their changeset live in `your-web-core`. Keep the two in
sync: the patch should never contain a behavior that is absent from the
reviewed core source.

## How it is wired

- `pnpm-workspace.yaml` maps the exact package version to the patch under
  `patchedDependencies`.
- `pnpm-lock.yaml` records the patch hash. A changed patch requires a lockfile
  update.
- `Dockerfile` copies `patches/` before `pnpm install --frozen-lockfile`.
- `.gitattributes` marks `patches/*.patch -text` so Windows checkout does not
  convert the patch to CRLF.

## Regenerate the patch

Do this when one of the six core files changes, or when a new core release is
not yet available.

1. Start from a clean install of the exact version:
   ```bash
   pnpm install --frozen-lockfile
   ```
2. Extract a clean copy for editing:
   ```bash
   pnpm patch @your-web-page/yourweb-core@0.33.2 --ignore-existing --edit-dir ../yourweb-core-patch
   ```
3. Build the core source before copying anything:
   ```bash
   (cd ../your-web-core && pnpm --filter @your-web-page/yourweb-core build)
   ```
   This refreshes `../your-web-core/packages/core/dist`; copying an old `dist` is
   the most common way to regenerate a patch that silently lacks the source
   fix. Stay in the site folder for the remaining steps.
4. Copy the current patched compiled files from the installed package into the
   edit directory. The installed package is under
   `node_modules/.pnpm/@your-web-page+yourweb-core@0.33.2.../node_modules/@your-web-page/yourweb-core`.
   For the file you changed in core source, copy the freshly built
   `../your-web-core/packages/core/dist` file instead; keep the existing patch
   changes in the other files.
5. Edit only the compiled files named above. Change the core source and
   changeset in `your-web-core` separately; do not edit `node_modules` as the
   source of truth.
6. Write the patch:
   ```bash
   pnpm patch-commit ../yourweb-core-patch
   ```
   Confirm that `pnpm-workspace.yaml` still points at the expected patch path
   and that `pnpm-lock.yaml` changed.
7. Verify a cold install and the installed contents:
   ```bash
   rm -rf node_modules
   pnpm install --frozen-lockfile
   grep -R "REFRESH_DELAYS" node_modules/.pnpm/@your-web-page+yourweb-core@0.33.2*/node_modules/@your-web-page/yourweb-core/dist/cache/cms-cache.js
   grep -R "cache: 'no-store'" node_modules/.pnpm/@your-web-page+yourweb-core@0.33.2*/node_modules/@your-web-page/yourweb-core/dist/payload/components/admin/MacroTextField.js
   ```
8. Run the site checks and a real macro save against the local Payload/Mongo
   stack before shipping the patch.

If `pnpm patch` reports that the package is already patched, `--ignore-existing`
extracts the unpatched package for the comparison; copy the patched compiled
files from the installed package as described above.

## Remove the patch

When a published core version contains the fixes:

1. Update `package.json` to the new core version.
2. Remove the `patchedDependencies` entry from `pnpm-workspace.yaml`.
3. Delete `patches/@your-web-page__yourweb-core@0.33.2.patch`.
4. Remove the `COPY patches ./patches` line from `Dockerfile` only if no other
   patch remains.
5. Regenerate the lockfile with `pnpm install`, then run a cold
   `pnpm install --frozen-lockfile`.
6. Confirm the installed core contains the fixes without the patch:
   ```bash
   grep -R "REFRESH_DELAYS" node_modules/.pnpm/@your-web-page+yourweb-core@*/node_modules/@your-web-page/yourweb-core/dist/cache/cms-cache.js
   ```
7. Re-run the site checks and the save probe. Remove this document and the
   `core-patch.md` link once the bridge is gone.

## Failure signs

- `ERR_PNPM_PATCH_NOT_APPLIED` or a frozen-lockfile error after changing the
  patch means the lockfile/patch hash is stale; regenerate with `pnpm install`.
- A patch that applies but has no effect usually means the installed package
  was resolved from a different version. Check the version in the path and the
  patch filename.
- A production image built before `patches/` was copied will install the
  unpatched package. Rebuild the dependency layer and verify the image's
  installed core before deploying.
