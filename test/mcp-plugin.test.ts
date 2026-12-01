import assert from 'node:assert/strict';
import test from 'node:test';
import { createMcpPlugin } from '@your-web-page/yourweb-core/payload/plugins/mcp';
import { seamstressContentGuide } from '@/content/mcp-guide';

const plugin = createMcpPlugin({
  contentGuide: seamstressContentGuide,
  serverName: 'yourseamstress.ca CMS',
}) as any;
const options = plugin.options;

/** Read the markdown content guide exactly as an MCP client receives it. */
async function readContentGuide(): Promise<string> {
  const response = await options.resources.contentGuide.handler({});
  return response.contents[0].text as string;
}

test('MCP exposes the global schema and section pages', () => {
  const globals = Object.keys(options.globals);

  assert.deepEqual(
    new Set(globals),
    new Set([
      'settings',
      'navigation',
      'footer',
      'projects-page',
      'posts-page',
      'services-page',
      'testimonials-page',
      'faqs-page',
    ]),
  );
});

test('MCP section globals explain their Settings-owned routes', () => {
  for (const slug of [
    'projects-page',
    'posts-page',
    'services-page',
    'testimonials-page',
    'faqs-page',
  ]) {
    assert.match(options.globals[slug].description, /landing page/i);
    assert.match(options.globals[slug].description, /Settings → Sections/);
  }
});

test('the content guide explains that writes invalidate public caches automatically', async () => {
  const guide = await readContentGuide();

  assert.match(guide, /## Caching and publishing/);
  assert.match(guide, /invalidate the\s+Next\.js cache automatically/);
  for (const surface of ['/sitemap.xml', '/sitemap', '/feed.xml', '/llms.txt', '/robots.txt']) {
    assert.ok(guide.includes(surface), `cache guide does not mention ${surface}`);
  }
  assert.match(guide, /Do not call a cache endpoint/);
});

test('the content guide documents the section landing-page globals', async () => {
  const guide = await readContentGuide();

  assert.match(guide, /## Section landing pages \(globals\)/);
  for (const slug of [
    'projects-page',
    'posts-page',
    'services-page',
    'testimonials-page',
    'faqs-page',
  ]) {
    assert.ok(guide.includes(slug), `content guide does not mention ${slug}`);
  }
  assert.match(guide, /Settings → Sections/);
});