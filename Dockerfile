# syntax=docker/dockerfile:1.7

FROM node:24-bookworm-slim AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@11.21.0 --activate

FROM base AS dependencies
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# Layer caching handles repeat installs; Cache mounts are intentionally not
# used because CI had to export and restore them on every build.
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

RUN --mount=type=secret,id=BUILD_ENV,required=true \
    node <<'NODE'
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

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3001
CMD ["node", "server.js"]
