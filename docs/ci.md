# CI

## Public repositories

`your-seamstress` and `your-web-core` are public so GitHub Actions minutes are
not charged against the private-project quota. No secrets live in the
repositories: deployment credentials are repository secrets, and local `.env`
files are ignored.

## Workflows

### Build and Deploy (`build-and-deploy.yml`)

- `Validate` runs on every push and pull request: frozen install, typecheck,
  lint and the unit tests.
- `Build and Deploy` and `Publish Release` only run on `main` and require the
  production secrets. Feature branches never deploy.

### Docker smoke (`docker-smoke.yml`)

This is the end-to-end check. It runs on every push and pull request and:

1. Starts a `mongo:8` service with a health check.
2. Creates a CI editor and seeds the disposable database with the repo's seed
   data, so the site has real pages to prerender.
3. Builds the production Docker image with the same `BUILD_ENV` secret contract
   as a real deployment, pointed at the seeded CI MongoDB through
   `host.docker.internal`.
4. Runs the image with the compiled standalone server and probes:
   - `/` renders the site,
   - `/admin/login` renders the CMS,
   - `/api/pages` returns a Payload REST response,
   - `/api/globals/settings` returns the settings global,
   - `/sitemap.xml` returns a sitemap.
5. Prints container logs on failure and always removes the container.

The build environment is disposable CI data: fake S3 and SMTP values let the
build initialize without external services. Email and uploads are not exercised
by this smoke test.

## Running the same check locally

Build and run the image against a local MongoDB:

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

docker build --secret id=BUILD_ENV,src=/tmp/build-env.json \
  --add-host host.docker.internal:host-gateway \
  -t your-seamstress:ci .

docker run -d --name smoke -p 3001:3001 \
  --add-host host.docker.internal:host-gateway \
  --env-file /tmp/build-env.json \
  -e CLAMAV_EMBEDDED=false \
  your-seamstress:ci

curl -f http://127.0.0.1:3001/
curl -f http://127.0.0.1:3001/admin/login
curl -f 'http://127.0.0.1:3001/api/pages?limit=1'
```

## Core package in the site

Until `@yourweb/core` is published to a registry, the site installs the packed
artifact from `vendor/yourweb-core-<version>.tgz`. The tarball is built from the
core repository (`pnpm build && pnpm pack`) and committed here so CI and Docker
builds do not need the sibling repository. After changing core, rebuild and
replace the vendored tarball, then update the dependency and lockfile.
