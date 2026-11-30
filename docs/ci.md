# CI

## Public repositories

`your-seamstress` and `your-web-core` are public, so GitHub Actions minutes are
not charged against the private-project quota. No application secrets live in
the repositories: deployment credentials are repository secrets, and local
`.env` files are ignored.

## Workflows

### Build and Deploy (`build-and-deploy.yml`)

- `Validate` runs on every push and pull request: vendored-artifact checksum,
  frozen install, typecheck, lint and unit tests.
- On `main`, `Docker smoke` runs first and `Build and Deploy` needs it. A
  failing smoke test therefore blocks the image push and Dokploy deployment.
  Feature branches and pull requests never deploy.
- A manual `workflow_dispatch` of `Build and Deploy` on any branch runs the
  same reusable smoke gate without deploying, so the gate can be exercised
  before merging.
- `Publish Release` records changelog entries on `main`.

### Docker smoke (`docker-smoke.yml`)

This workflow runs on feature branches and pull requests, and is also called by
`Build and Deploy` on `main`, so production is gated by the same checks.

1. Starts a `mongo:8` service with a health check.
2. Derives the build, runtime and seed environment from
   `.github/ci.env.json`.
3. Verifies the vendored core tarball against its SHA-256 checksum.
4. Creates a CI editor and seeds the disposable `site_ci` database with the real
   seed data.
5. Builds the image with the same `BUILD_ENV` secret contract as production.
6. Runs the standalone server and runs `scripts/smoke-ci.sh`, which checks:
   - `/` renders seeded content,
   - `/admin/login` and `/admin` render the CMS,
   - `/api/pages` contains the seeded Accessibility page,
   - `/api/globals/settings` returns the settings global,
   - `/sitemap.xml` contains URLs,
   - GraphQL returns seeded pages,
   - `/api/users/login` and `/api/users/me` authenticate the seeded editor,
   - the Accessibility page is served from the prerender cache
     (`x-nextjs-cache: HIT`),
   - a REST `PATCH` updates the page,
   - the public page reflects the write, proving cache invalidation works,
   - the container stays running and its log has no unhandled errors or
     server-action boundary errors.

Fake S3 and SMTP values let the build initialize without external services.
Uploads and email delivery are not exercised. The smoke signs in through the
REST API and renders `/admin`, but it does not drive an authenticated admin UI
save, draft preview or media upload.

The production deployment rebuilds the image against the production database
and S3 configuration, so a failure that only occurs with production content is
not caught by this gate. The gate proves the code, container and core content
paths before that production build runs.

`scripts/seed-ci.ts` refuses to run unless `CI_SEED=1`,
`CI_SEED_DATABASE` equals the database name in `DATABASE_URI`, and the URI
points at `127.0.0.1`, `localhost` or `host.docker.internal`. Naming the
database explicitly prevents accidentally wiping the local development database.

## Running the same check locally

The environment template and probe script are the ones CI uses. You need
Docker, pnpm, curl and jq (`winget install jqlang.jq` on Windows, or your
package manager's jq package).

```bash
docker rm -f smoke ci-mongo >/dev/null 2>&1 || true
docker run -d --name ci-mongo -p 27017:27017 mongo:8

for _ in $(seq 1 30); do
  docker exec ci-mongo mongosh --quiet --eval 'db.runCommand({ ping: 1 })' \
    >/dev/null 2>&1 && break
  sleep 1
done
docker exec ci-mongo mongosh --quiet --eval 'db.runCommand({ ping: 1 })' >/dev/null

cp .github/ci.env.json /tmp/build-env.json
jq -r 'to_entries[] | "\(.key)=\(.value)"' /tmp/build-env.json > /tmp/runtime.env
sed 's#host.docker.internal#127.0.0.1#' /tmp/runtime.env > /tmp/seed.env

pnpm install --frozen-lockfile
sha256sum -c vendor/abdulmalik813-yourweb-core-0.5.0.tgz.sha256

set -a
. /tmp/seed.env
set +a
CI_SEED=1 pnpm exec tsx scripts/seed-ci.ts

docker build --secret id=BUILD_ENV,src=/tmp/build-env.json \
  --add-host host.docker.internal:host-gateway \
  -t your-seamstress:ci .

docker run -d --name smoke -p 3001:3001 \
  --add-host host.docker.internal:host-gateway \
  --env-file /tmp/runtime.env \
  -e CLAMAV_EMBEDDED=false \
  your-seamstress:ci

SMOKE_CONTAINER=smoke bash scripts/smoke-ci.sh

docker rm -f smoke ci-mongo
```

The script leaves its responses under `/tmp/your-seamstress-smoke` for
inspection. Set `SMOKE_BASE_URL` to probe a different origin; set
`SMOKE_CONTAINER` only when a matching local container should also be checked
for running state and log errors.

## Core package in the site

The core is published to GitHub Packages as
[`@abdulmalik813/yourweb-core`](https://github.com/abdulmalik813/your-web-core/pkgs/npm/yourweb-core).
GitHub Packages requires a personal access token with at least `read:packages`
even for a public package, so this site keeps a vendored tarball for clean
checkouts and Docker builds that do not have package credentials. The tarball is
built from the core repository and committed with a SHA-256 file.

To consume the hosted package instead, authenticate in the user-level npm config
(project-level token interpolation is ignored by pnpm) with a token that has
`read:packages`:

```ini
# ~/.npmrc
@abdulmalik813:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Then change the dependency in `package.json` to the published version and run
`NODE_AUTH_TOKEN=... pnpm install`. In GitHub Actions, `actions/setup-node` with
`registry-url`, `scope: '@abdulmalik813'` and `NODE_AUTH_TOKEN:
${{ secrets.GITHUB_TOKEN }}` provides this authentication; grant `packages:
read`. `vendor/README.md` records the source commit and the refresh procedure.
The checksum is verified in `Validate`, the smoke workflow and the Docker
dependency stage, so every build path checks the same bytes.
