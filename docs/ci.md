# CI

## Public repositories

`your-seamstress` and `your-web-core` are public, so GitHub Actions minutes are
not charged against the private-project quota. No secrets live in the
repositories: deployment credentials are repository secrets, and local `.env`
files are ignored.

## Workflows

### Build and Deploy (`build-and-deploy.yml`)

- `Validate` runs on every push and pull request: frozen install, typecheck,
  lint and unit tests.
- `Build and Deploy` and `Publish Release` only run on `main` and need the
  production secrets. Feature branches never deploy.

### Docker smoke (`docker-smoke.yml`)

Runs on every push and pull request and verifies the production image:

1. Starts a `mongo:8` service with a health check.
2. Writes one CI environment, then derives the seed and runtime files from it.
3. Verifies the vendored core tarball against its SHA-256 checksum.
4. Creates a CI editor and seeds the disposable database with the real seed
   data.
5. Builds the image with the same `BUILD_ENV` secret contract as production.
6. Runs the standalone server and checks:
   - `/` renders seeded content,
   - `/admin/login` and `/admin` render the CMS,
   - `/api/pages` contains the seeded Accessibility page,
   - `/api/globals/settings` returns the settings global,
   - `/api/users/login` and `/api/users/me` authenticate the seeded editor,
   - a REST `PATCH` updates the page,
   - the public page reflects the write, proving cache invalidation works,
   - the container stays running and its log has no unhandled errors or
     server-action boundary errors.
7. Prints container logs on failure and always removes the container.

Fake S3 and SMTP values let the build initialize without external services.
Uploads and email delivery are not exercised.

`scripts/seed-ci.ts` refuses to run unless `CI_SEED=1` is set and
`DATABASE_URI` points at `127.0.0.1`, `localhost` or `host.docker.internal`.
This prevents accidentally wiping a real database.

## Running the same check locally

```bash
docker run -d --name ci-mongo -p 27017:27017 mongo:8

jq -n '{
  NEXT_PUBLIC_SERVER_URL: "http://127.0.0.1:3001",
  PAYLOAD_SECRET: "local-ci-secret-0123456789abcdef",
  DATABASE_URI: "mongodb://host.docker.internal:27017/site",
  EMAIL_FROM: "ci@example.com",
  EMAIL_FROM_NAME: "CI",
  EMAIL_TO: "ci@example.com",
  SMTP_HOST: "127.0.0.1",
  SMTP_PORT: "1025",
  SMTP_SECURE: "false",
  SMTP_USER: "ci",
  SMTP_PASS: "ci",
  S3_ACCESS_KEY_ID: "ci",
  S3_SECRET_ACCESS_KEY: "ci",
  S3_BUCKET: "ci",
  S3_ENDPOINT: "https://s3.example.com",
  S3_REGION: "us-east-1"
}' > /tmp/build-env.json

jq -r 'to_entries[] | "\(.key)=\(.value)"' /tmp/build-env.json > /tmp/runtime.env
sed 's#host.docker.internal#127.0.0.1#' /tmp/runtime.env > /tmp/seed.env

pnpm install --frozen-lockfile
sha256sum -c vendor/yourweb-core-0.1.0.tgz.sha256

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

curl -f http://127.0.0.1:3001/
curl -f http://127.0.0.1:3001/admin/login
curl -f 'http://127.0.0.1:3001/api/pages?limit=100&depth=0'
```

For a fully authenticated local check, log in with the seeded
`ci@example.com` / `ci-not-a-real-password` credentials and use the returned
JWT with `Authorization: JWT <token>` for the write request.

## Core package in the site

Until `@yourweb/core` is published to a registry, the site installs the packed
artifact from `vendor/yourweb-core-<version>.tgz`. The tarball is built from the
core repository (`pnpm build && pnpm pack`) and committed with a SHA-256 file so
CI and Docker builds do not need the sibling repository. After changing core,
rebuild and replace the vendored tarball and checksum, then update the
dependency and lockfile.
