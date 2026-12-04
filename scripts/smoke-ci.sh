#!/usr/bin/env bash
#
# Probe a running production image. CI and docs/ci.md both use this script.
#
#   SMOKE_BASE_URL=http://127.0.0.1:3001 \
#   SMOKE_CONTAINER=smoke \
#   bash scripts/smoke-ci.sh
#
# SMOKE_CONTAINER is optional; when set, the container must still be running
# and its log must be free of unhandled errors.
set -euo pipefail

BASE="${SMOKE_BASE_URL:-http://127.0.0.1:3001}"
WORK_DIR="${SMOKE_WORK_DIR:-/tmp/your-seamstress-smoke}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${SMOKE_ENV_FILE:-$ROOT/.github/ci.env.json}"
mkdir -p "$WORK_DIR"

fail() {
  echo "ERROR: $*" >&2
  exit 1
}

CI_EDITOR_EMAIL="$(jq -r '.CI_EDITOR_EMAIL // empty' "$ENV_FILE")"
CI_EDITOR_PASSWORD="$(jq -r '.CI_EDITOR_PASSWORD // empty' "$ENV_FILE")"
PAGE_SLUG="$(jq -r '.CI_SMOKE_PAGE_SLUG // empty' "$ENV_FILE")"
[ -n "$CI_EDITOR_EMAIL" ] && [ -n "$CI_EDITOR_PASSWORD" ] && [ -n "$PAGE_SLUG" ] \
  || fail "the CI fixture is missing from $ENV_FILE."

READY=0
for _ in $(seq 1 90); do
  if curl -fsS --max-time 5 -o "$WORK_DIR/home.html" "$BASE/"; then
    READY=1
    break
  fi
  sleep 2
done
[ "$READY" -eq 1 ] || fail "the app did not become ready."
grep -qi 'Your Seamstress' "$WORK_DIR/home.html" || fail "the home page is missing the site name."

# The custom API must be reachable at its canonical path, not the retired
# aliases that were removed during the core-package migration.
CORE_SEARCH_STATUS="$(curl -sS --max-time 10 -o "$WORK_DIR/search.json" -w '%{http_code}' \
  "$BASE/api/core/search?collection=posts")"
[ "$CORE_SEARCH_STATUS" = "200" ] || fail "/api/core/search returned $CORE_SEARCH_STATUS."
jq -e '(.docs | type == "array") and (.totalDocs | type == "number")' \
  "$WORK_DIR/search.json" >/dev/null || fail "the core search response is malformed."

CORE_FAQ_STATUS="$(curl -sS --max-time 10 -o "$WORK_DIR/faq-search.json" -w '%{http_code}' \
  "$BASE/api/core/search?collection=faqs")"
[ "$CORE_FAQ_STATUS" = "200" ] || fail "/api/core/search?collection=faqs returned $CORE_FAQ_STATUS."
jq -e '(.docs | length > 0) and ([.docs[] | select(
  ((keys | sort) != ["category", "excerpt", "id", "publishDate", "readTime", "sections", "slug", "tags", "title"]) or
  (.title | type != "string") or (.title | length == 0) or
  (.slug | type != "string") or (.slug | length == 0) or
  (.category | type != "string") or (.category | length == 0) or
  (.category | test("^[0-9a-f]{24}$"))
)] | length == 0)' "$WORK_DIR/faq-search.json" >/dev/null \
  || fail "the FAQ search response has an unusable field, a category id, or an internal key."

CORE_SESSION_STATUS="$(curl -sS --max-time 10 -o "$WORK_DIR/session.json" -w '%{http_code}' \
  "$BASE/api/core/admin/session")"
[ "$CORE_SESSION_STATUS" = "200" ] || fail "/api/core/admin/session returned $CORE_SESSION_STATUS."
jq -e '.signedIn == false' "$WORK_DIR/session.json" >/dev/null \
  || fail "the signed-out core admin session is malformed."

LEGACY_STATUS="$(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$BASE/api/socials/status")"
[ "$LEGACY_STATUS" = "404" ] || fail "the retired /api/socials/status alias returned $LEGACY_STATUS."

# These filters must work against existing seed rows, not just freshly indexed
# ones: projects and FAQs predate the search title/category normalization.
for check in 'faqs&q=what' 'projects&q=Little' 'projects&category=Embroidery' 'posts&category=embroidery'; do
  CORE_FILTER_STATUS="$(curl -sS --max-time 10 -o "$WORK_DIR/search-filter.json" -w '%{http_code}' \
    "$BASE/api/core/search?collection=$check")"
  [ "$CORE_FILTER_STATUS" = "200" ] || fail "/api/core/search?collection=$check returned $CORE_FILTER_STATUS."
  jq -e '.docs | length > 0' "$WORK_DIR/search-filter.json" >/dev/null \
    || fail "/api/core/search?collection=$check returned no matching docs."
 done

curl -fsS --max-time 10 "$BASE/admin/login" -o "$WORK_DIR/admin-login.html"
# Core derives the admin title suffix from the site brand, so match the CMS title
# itself instead of one brand spelling.
grep -qiE '<title>[^<]*CMS</title>' "$WORK_DIR/admin-login.html" || fail "the admin login page did not render."

ADMIN_STATUS="$(curl -sL --max-time 10 -o "$WORK_DIR/admin.html" -w '%{http_code}' "$BASE/admin")"
[ "$ADMIN_STATUS" = "200" ] || fail "/admin returned $ADMIN_STATUS."
grep -qiE '<title>[^<]*CMS</title>' "$WORK_DIR/admin.html" || fail "the admin page did not render."

curl -fsS --max-time 10 "$BASE/api/pages?limit=100&depth=0" -o "$WORK_DIR/pages.json"
jq -e --arg slug "$PAGE_SLUG" '.totalDocs > 0 and ([.docs[] | select(.slug == $slug)] | length == 1)' \
  "$WORK_DIR/pages.json" >/dev/null || fail "the seeded $PAGE_SLUG page is missing."

PAGE_ID="$(jq -r --arg slug "$PAGE_SLUG" '.docs[] | select(.slug == $slug) | .id' "$WORK_DIR/pages.json")"

curl -fsS --max-time 10 "$BASE/api/globals/settings?depth=0" -o "$WORK_DIR/settings.json"
jq -e '.globalType == "settings"' "$WORK_DIR/settings.json" >/dev/null || fail "the settings global is unavailable."

curl -fsS --max-time 10 "$BASE/sitemap.xml" -o "$WORK_DIR/sitemap.xml"
grep -q '<loc>' "$WORK_DIR/sitemap.xml" || fail "the sitemap has no URLs."

GRAPHQL="$(curl -fsS --max-time 10 \
  -X POST \
  -H 'content-type: application/json' \
  -d '{"query":"{ Pages(limit: 1) { totalDocs } }"}' \
  "$BASE/api/graphql")"
printf '%s' "$GRAPHQL" | jq -e '.data.Pages.totalDocs > 0' >/dev/null \
  || fail "the GraphQL API returned no pages."

LOGIN="$(curl -fsS --max-time 10 \
  -X POST \
  -H 'content-type: application/json' \
  -d "{\"email\":\"$CI_EDITOR_EMAIL\",\"password\":\"$CI_EDITOR_PASSWORD\"}" \
  "$BASE/api/users/login")"
TOKEN="$(printf '%s' "$LOGIN" | jq -r '.token // empty')"
[ -n "$TOKEN" ] || fail "the seeded CI editor could not log in."

curl -fsS --max-time 10 \
  -H "Authorization: JWT $TOKEN" \
  "$BASE/api/users/me" \
  | jq -e --arg email "$CI_EDITOR_EMAIL" '.user.email == $email' >/dev/null \
  || fail "the authenticated user is not the seeded CI editor."

# The page must be served from the prerender cache before the write, otherwise
# the test would not prove invalidation.
for _ in 1 2; do
  curl -fsS --max-time 10 "$BASE/$PAGE_SLUG" -o "$WORK_DIR/public.html" -D "$WORK_DIR/headers.txt"
done
grep -qi '^x-nextjs-cache: HIT' "$WORK_DIR/headers.txt" \
  || fail "the public page was not cached before the write; cache invalidation is untested."

MARKER="CI-smoke-$(date +%s)"
curl -fsS --max-time 10 \
  -X PATCH \
  -H "Authorization: JWT $TOKEN" \
  -H 'content-type: application/json' \
  -d "{\"title\":\"$MARKER\"}" \
  "$BASE/api/pages/$PAGE_ID" \
  | jq -e --arg marker "$MARKER" '.doc.title == $marker' >/dev/null \
  || fail "the authenticated page write failed."

INVALIDATED=0
for _ in $(seq 1 30); do
  curl -fsS --max-time 10 "$BASE/$PAGE_SLUG" -o "$WORK_DIR/public.html" || true
  if grep -q "$MARKER" "$WORK_DIR/public.html"; then
    INVALIDATED=1
    break
  fi
  sleep 2
done
[ "$INVALIDATED" -eq 1 ] || fail "the public page did not reflect the CMS write; cache invalidation failed."

if [ -n "${SMOKE_CONTAINER:-}" ]; then
  [ "$(docker inspect -f '{{.State.Running}}' "$SMOKE_CONTAINER")" = "true" ] \
    || fail "the container stopped during the smoke test."

  docker logs "$SMOKE_CONTAINER" > "$WORK_DIR/container.log" 2>&1
  if grep -q 'Functions cannot be passed directly to Client Components' "$WORK_DIR/container.log"; then
    fail "the admin server-action boundary regressed."
  fi
  if grep -qE '(^|[[:space:]])⨯' "$WORK_DIR/container.log"; then
    fail "the runtime logged an unhandled error."
  fi
fi

echo "All smoke checks passed."
