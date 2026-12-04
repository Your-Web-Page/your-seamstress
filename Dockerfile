# syntax=docker/dockerfile:1.7

FROM node:24-bookworm-slim AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@11.21.0 --activate

FROM base AS dependencies
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
# The site carries a temporary core patch until the next core release.
COPY patches ./patches
# Core and the other scoped packages come from GitHub Packages; the token is
# supplied as a BuildKit secret so it never lands in an image layer or the build
# context.
RUN --mount=type=secret,id=NODE_AUTH_TOKEN,required=true \
    set -eu; \
    printf '//npm.pkg.github.com/:_authToken=%s\n' "$(cat /run/secrets/NODE_AUTH_TOKEN)" > /tmp/npmrc; \
    NPM_CONFIG_USERCONFIG=/tmp/npmrc pnpm install --frozen-lockfile; \
    rm -f /tmp/npmrc
# Layer caching handles repeat installs; Cache mounts are intentionally not
# used because CI had to export and restore them on every build.

FROM base AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

# pnpm re-verifies the dependency state before it runs a script and falls back to
# an install when that check trips, which happens once a cached dependency layer
# is restored. Mount the dependency stage's token here too so that re-check can
# authenticate against GitHub Packages; the throwaway npmrc is removed in this
# same layer, so the token never reaches an image layer.
RUN --mount=type=secret,id=BUILD_ENV,required=true \
    --mount=type=secret,id=NODE_AUTH_TOKEN,required=true \
    set -eu; \
    trap 'rm -f /tmp/npmrc' EXIT; \
    printf '//npm.pkg.github.com/:_authToken=%s\n' "$(cat /run/secrets/NODE_AUTH_TOKEN)" > /tmp/npmrc; \
    NPM_CONFIG_USERCONFIG=/tmp/npmrc node <<'NODE'
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');

let parsed;

try {
  parsed = JSON.parse(fs.readFileSync('/run/secrets/BUILD_ENV', 'utf8'));
} catch {
  console.error('ERROR: Invalid build environment.');
  process.exit(1);
}

if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') {
  console.error('ERROR: Invalid build environment.');
  process.exit(1);
}

const buildEnv = {};

for (const [key, value] of Object.entries(parsed)) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
    console.error('ERROR: Invalid environment variable name.');
    process.exit(1);
  }

  if (value === null || value === undefined) {
    buildEnv[key] = '';
  } else if (typeof value === 'string') {
    buildEnv[key] = value;
  } else {
    buildEnv[key] = String(value);
  }
}

if (
  !/^mongodb(?:\+srv)?:\/\//i.test(buildEnv.DATABASE_URI || '') ||
  !buildEnv.NEXT_PUBLIC_SERVER_URL ||
  !buildEnv.PAYLOAD_SECRET ||
  !buildEnv.EMAIL_FROM ||
  !buildEnv.EMAIL_FROM_NAME ||
  !buildEnv.S3_ACCESS_KEY_ID ||
  !buildEnv.S3_BUCKET ||
  !buildEnv.S3_ENDPOINT ||
  !buildEnv.S3_REGION ||
  !buildEnv.S3_SECRET_ACCESS_KEY
) {
  console.error('ERROR: Required application, MongoDB, or S3 build configuration is missing or invalid.');
  process.exit(1);
}

const result = spawnSync('pnpm', ['build'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ...buildEnv,
  },
});

if (result.error) {
  console.error('ERROR: Application build failed to start.');
  process.exit(1);
}

process.exit(result.status ?? 1);
NODE

FROM node:24-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME="0.0.0.0"
ENV PORT=3001

# The runtime image is self-contained: clamd runs on loopback and the app
# reaches it at the default host/port. Set CLAMAV_EMBEDDED=false to use an
# external scanner instead.
ENV CLAMAV_EMBEDDED=true
ENV CLAMAV_HOST=127.0.0.1
ENV CLAMAV_PORT=3310

RUN apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
      ca-certificates \
      clamav-daemon \
      clamav-freshclam \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /run/clamav /var/lib/clamav /var/log/clamav \
    && (freshclam --stdout || echo "ClamAV signatures will be downloaded at container startup.") \
    && chmod -R a+rX /var/lib/clamav

COPY docker/clamd.conf /etc/clamav/clamd.conf
COPY docker/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3001
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["node", "server.js"]
