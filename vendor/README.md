# Vendored `@yourweb/core`

`yourweb-core-0.5.0.tgz` is the packed output of
[`abdulmalik813/your-web-core`](https://github.com/abdulmalik813/your-web-core)
at commit `04dda53` (core-owned backend/admin defaults and site extension wiring). It is committed because
the package is not published to a registry yet, so clean CI checkouts and the
Docker build do not need the sibling repository.

`yourweb-core-0.5.0.tgz.sha256` pins the exact file. CI's `Validate` and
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
pnpm --filter @yourweb/core build
cd packages/core
pnpm pack --pack-destination ../../../your-seamstress/vendor
```

Then, in this repository:

```bash
cd ../../../your-seamstress
sha256sum vendor/yourweb-core-0.5.0.tgz \
  > vendor/yourweb-core-0.5.0.tgz.sha256
pnpm install
```

Update the source commit in this file and run `pnpm typecheck`, `pnpm lint` and
`pnpm test`. The checksum file records the tarball path relative to the
repository root, which is what the build-stage verification expects.
