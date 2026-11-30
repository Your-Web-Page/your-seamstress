# Vendored `@abdulmalik813/yourweb-core`

`abdulmalik813-yourweb-core-0.5.0.tgz` is the packed output of
[`abdulmalik813/your-web-core`](https://github.com/abdulmalik813/your-web-core)
at commit `5296073` (core-owned backend/admin defaults and site extension wiring).
The same version is published to GitHub Packages at
[`@abdulmalik813/yourweb-core`](https://github.com/abdulmalik813/your-web-core/pkgs/npm/yourweb-core).
The tarball remains committed so clean CI checkouts and the Docker build do not
need a `read:packages` token. To consume the registry version, add the registry
and auth token to the user-level npm config (pnpm does not read project-level
token interpolation):

```ini
# ~/.npmrc
@abdulmalik813:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Then replace the `file:` dependency in the site's `package.json` with the
published version and run `NODE_AUTH_TOKEN=... pnpm install`. See
[`docs/ci.md`](../docs/ci.md) for the CI setup.

`abdulmalik813-yourweb-core-0.5.0.tgz.sha256` pins the exact file. CI's `Validate` and
`Docker smoke` workflows and the Docker dependency stage verify it with
`sha256sum -c`.

Because a checksum proves integrity rather than freshness, record the source
commit above whenever the tarball is refreshed. A source-level comparison is
not automated: packing the same commit twice is not guaranteed to produce
byte-identical tarballs.

## Refresh

In `your-web-core` at the intended commit:

```bash
pnpm install
pnpm --filter @abdulmalik813/yourweb-core build
cd packages/core
pnpm pack --pack-destination ../../../your-seamstress/vendor
```

Then, in this repository:

```bash
cd ../../../your-seamstress
sha256sum vendor/abdulmalik813-yourweb-core-0.5.0.tgz \
  > vendor/abdulmalik813-yourweb-core-0.5.0.tgz.sha256
pnpm install
```

Update the source commit in this file and run `pnpm typecheck`, `pnpm lint` and
`pnpm test`. The checksum file records the tarball path relative to the
repository root, which is what the build-stage verification expects.
