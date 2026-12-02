# CI

## Public repositories

`your-seamstress` and `your-web-core` are public, so GitHub Actions minutes are
not charged against the private-project quota. No application secrets live in
the repositories: deployment credentials are repository secrets, and local
`.env` files are ignored.

## Workflows

### CI (`ci.yml`)

`CI` is the only entry point for checks. It runs on every push, on any branch,
and on manual `workflow_dispatch`.

1. `Validate` — authenticated frozen install, typecheck, lint and unit tests.
2. `Docker smoke` — the reusable gate from `docker-smoke.yml`. It starts only
   after `Validate` passes, and a failure fails the CI run, which blocks the
   deploy workflow.
3. `Publish Release` — on `main` only, after the gate: records changelog
   entries and creates a GitHub Release. It works from the current tip of
   `main` and retries there if another push moved it, so two pushes landing
   close together cannot conflict over `CHANGELOG.md`. A run that finds nothing
   left in the Unreleased section publishes nothing and still passes.

There is no `pull_request` trigger: this repository ships by pushing straight to
`main`, so the push is what runs the gate, and one push is one run. A push to
`main` continues to the release step and then to `Deploy`; a push to any other
branch stops after the smoke gate and never deploys.

CI holds no deployment credentials: it never pushes an image, never reads the
production `ENV` secret and never calls Dokploy.

### Deploy (`deploy.yml`)

- Started by `workflow_run` once `CI` completes successfully on `main`, for the
  exact commit CI validated (`workflow_run.head_sha`). A failed or cancelled CI
  run deploys nothing. It can also be dispatched manually on `main`.
- Loads the production `ENV` secret, validates it and masks its values, then
  rebuilds the image against the production database and S3 configuration.
- The image build reads CMS content while prerendering, so the workflow opens
  the database tunnel on the runner for the length of the build.
- Pushes `latest` and the commit SHA to GHCR, triggers the Dokploy deployment
  hook, then closes the tunnel and removes every credential.

### Docker smoke (`docker-smoke.yml`)

A reusable workflow (`workflow_call`) with no triggers of its own: `CI` calls it
on every run, so feature branches, pull requests and `main` are gated by the same
checks and nothing runs twice.

1. Starts a `mongo:8` service with a health check.
2. Derives the build, runtime and seed environment from
   `.github/ci.env.json`.
3. Creates a CI editor and seeds the disposable `site_ci` database with the real
   seed data.
4. Builds the image with the same `BUILD_ENV` and `NODE_AUTH_TOKEN` secret
   contract as production.
5. Runs the standalone server and runs `scripts/smoke-ci.sh`, which checks:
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

export NODE_AUTH_TOKEN=...
pnpm install --frozen-lockfile
printf '%s' "$NODE_AUTH_TOKEN" > /tmp/node-auth-token

set -a
. /tmp/seed.env
set +a
CI_SEED=1 pnpm exec tsx scripts/seed-ci.ts

docker build --secret id=BUILD_ENV,src=/tmp/build-env.json \
  --secret id=NODE_AUTH_TOKEN,src=/tmp/node-auth-token \
  --add-host host.docker.internal:host-gateway \
  -t your-seamstress:ci .
rm -f /tmp/node-auth-token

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

The core is installed from GitHub Packages as
[`@your-web-page/yourweb-core`](https://github.com/Your-Web-Page/your-web-core/pkgs/npm/yourweb-core).
GitHub Packages requires a token with at least `read:packages`, even for a public
package. Local installs use the user-level npm config (project-level token
interpolation is ignored by pnpm):

```ini
# ~/.npmrc
@your-web-page:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Then run `NODE_AUTH_TOKEN=... pnpm install`. In GitHub Actions,
`actions/setup-node` with `registry-url`, `scope: '@your-web-page'` and
`NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` provides this authentication;
grant `packages: read` (the deploy workflow has `packages: write`).
The package is public, so no package-specific Actions access grant is needed.
Docker receives the token as a BuildKit secret named `NODE_AUTH_TOKEN`, so it is
not copied into the image or the build context. No token is committed.
