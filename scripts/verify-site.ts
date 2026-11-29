/**
 * Read-only production smoke test for the public site.
 *
 * Usage:
 *   SITE_URL=http://127.0.0.1:3001 pnpm test:e2e
 *
 * It reads robots.txt, every advertised sitemap, the full sitemap, the HTML
 * sitemap, the feed and llms.txt, then fetches every indexable URL. It never
 * signs in or writes CMS data, so it is safe to run against a preview or a
 * local dev server.
 */
import assert from 'node:assert/strict';

const base = (process.env.SITE_URL || 'http://127.0.0.1:3001').replace(/\/+$/, '');
const timeoutMs = Number(process.env.SITE_TIMEOUT_MS || 30_000);
const concurrency = Math.max(1, Number(process.env.SITE_CONCURRENCY || 4));

type Check = { name: string; ok: boolean; detail: string };

const checks: Check[] = [];
let failures = 0;

function record(name: string, detail: string, ok = true) {
  checks.push({ name, ok, detail });
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

async function request(path: string): Promise<Response> {
  const url = path.startsWith('http') ? path : `${base}${path}`;
  return fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'user-agent': 'yourseamstress-site-verifier/1.0' },
  });
}

async function expectStatus(path: string, status = 200): Promise<Response> {
  const response = await request(path);
  assert.equal(response.status, status, `${path} returned ${response.status}, expected ${status}`);
  return response;
}

function pathOf(url: string): string {
  const parsed = new URL(url);
  return `${parsed.pathname}${parsed.search}`;
}

function locations(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

async function runCheck(name: string, run: () => Promise<string>) {
  try {
    record(name, await run());
  } catch (error) {
    record(name, error instanceof Error ? error.message : String(error), false);
  }
}

async function mapLimit<T, R>(items: T[], limit: number, run: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next;
        next += 1;
        results[index] = await run(items[index]);
      }
    }),
  );
  return results;
}

const sitemapPaths: string[] = [];

await runCheck('robots.txt', async () => {
  const response = await expectStatus('/robots.txt');
  const contentType = response.headers.get('content-type') ?? '';
  assert.match(contentType, /text\/plain/i);
  const body = await response.text();
  assert.match(body, /User-Agent: \*/i);
  assert.match(body, /Sitemap: https?:\/\//i);
  for (const match of body.matchAll(/^Sitemap:\s*(\S+)$/gim)) {
    const path = pathOf(match[1]);
    if (!sitemapPaths.includes(path)) sitemapPaths.push(path);
  }
  assert.ok(sitemapPaths.length >= 2, 'robots.txt did not advertise the section sitemaps');
  return `${sitemapPaths.length} sitemaps advertised`;
});

await runCheck('advertised sitemaps', async () => {
  assert.ok(sitemapPaths.length >= 2, 'no sitemap URLs were found in robots.txt');
  await mapLimit(sitemapPaths, concurrency, async (path) => {
    const response = await expectStatus(path);
    assert.match(response.headers.get('content-type') ?? '', /xml/i, `${path} is not XML`);
    const xml = await response.text();
    assert.match(xml, /<urlset\b/, `${path} is not a urlset`);
    assert.ok(locations(xml).length > 0, `${path} has no URLs`);
  });
  return `${sitemapPaths.length}/${sitemapPaths.length} returned valid XML`;
});

const pagePaths = new Set<string>();

await runCheck('full sitemap', async () => {
  const response = await expectStatus('/sitemap.xml');
  assert.match(response.headers.get('content-type') ?? '', /xml/i);
  const xml = await response.text();
  assert.match(xml, /<urlset\b/);
  const urls = locations(xml);
  assert.ok(urls.length >= 3, 'full sitemap contains too few URLs');
  for (const url of urls) pagePaths.add(pathOf(url));
  return `${urls.length} indexable URLs`;
});

await runCheck('HTML sitemap', async () => {
  const response = await expectStatus('/sitemap');
  const body = await response.text();
  assert.match(response.headers.get('content-type') ?? '', /text\/html/i);
  assert.match(body, /<html/i);
  return 'rendered';
});

await runCheck('RSS feed', async () => {
  const response = await expectStatus('/feed.xml');
  assert.match(response.headers.get('content-type') ?? '', /xml/i);
  const xml = await response.text();
  assert.match(xml, /<rss\b/);
  assert.match(xml, /<channel>/);
  const itemCount = (xml.match(/<item>/g) ?? []).length;
  assert.ok(itemCount > 0, 'RSS feed has no items');
  return `${itemCount} item(s)`;
});

await runCheck('llms.txt', async () => {
  const response = await expectStatus('/llms.txt');
  assert.match(response.headers.get('content-type') ?? '', /text\/plain/i);
  const body = await response.text();
  assert.match(body, /^#\s+\S+/);
  return `${body.length} bytes`;
});

await runCheck('public pages', async () => {
  assert.ok(pagePaths.size > 0, 'the sitemap has no page URLs');
  await mapLimit([...pagePaths], concurrency, async (path) => {
    const response = await expectStatus(path);
    assert.match(
      response.headers.get('content-type') ?? '',
      /text\/html/i,
      `${path} is not HTML`,
    );
    const html = await response.text();
    assert.match(html, /<html/i, `${path} is missing its document`);
    assert.match(html, /<\/html>/i, `${path} is truncated`);
    assert.doesNotMatch(html, /Application error:|Internal Server Error/i, `${path} rendered an error`);
    assert.ok(html.length > 2_000, `${path} looks empty`);
  });
  return `${pagePaths.size}/${pagePaths.size} returned rendered HTML`;
});

await runCheck('unknown page returns 404', async () => {
  const path = `/missing-page-${Date.now().toString(36)}`;
  const response = await expectStatus(path, 404);
  assert.match(response.headers.get('content-type') ?? '', /text\/html/i);
  return path;
});

await runCheck('unknown sitemap returns 404', async () => {
  await expectStatus('/sitemaps/not-a-section', 404);
  await expectStatus('/not-a-section-sitemap.xml', 404);
  return 'both shared and rewritten routes';
});

await runCheck('news sitemap rewrite', async () => {
  assert.ok(sitemapPaths.some((path) => path.includes('-news-sitemap.xml')), 'no news sitemap advertised');
  return 'advertised and covered above';
});

console.log(`\n${checks.length - failures}/${checks.length} checks passed.`);
if (failures > 0) {
  console.error(`${failures} site check(s) failed.`);
  process.exitCode = 1;
}
