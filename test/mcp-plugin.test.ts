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

test('MCP exposes every global including Social Integration and section pages', () => {
  const globals = Object.keys(options.globals);

  assert.deepEqual(
    new Set(globals),
    new Set([
      'settings',
      'navigation',
      'footer',
      'social-integration',
      'projects-page',
      'posts-page',
      'services-page',
      'testimonials-page',
      'faqs-page',
    ]),
  );
  assert.equal(globals.includes('social'), false);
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

test('MCP Social Integration description documents the rename and credential rules', () => {
  const description = options.globals['social-integration'].description as string;

  assert.match(description, /Social Integration/);
  assert.match(description, /formerly Social/);
  assert.match(description, /Facebook/);
  assert.match(description, /Instagram/);
  assert.match(description, /LinkedIn/);
  assert.match(description, /Google Business Profile/);
  assert.match(description, /never be read back or written through MCP/);
});

test('the MCP content guide uses the Social Integration name everywhere', async () => {
  const guide = await readContentGuide();

  assert.match(guide, /Social Integration/);
  assert.match(guide, /\/admin\/globals\/social-integration/);
  assert.match(guide, /social-integration/);
  assert.doesNotMatch(guide, /Social global/);
  assert.doesNotMatch(guide, /Social settings/);
  assert.doesNotMatch(guide, /Social ›/);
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

test('the content guide documents LinkedIn publishing and status', async () => {
  const guide = await readContentGuide();

  assert.match(guide, /LinkedIn/);
  assert.match(guide, /linkedinPostId/);
  assert.match(guide, /linkedinPublishedAt/);
  assert.match(guide, /linkedin: \{ connected, enabled, accountName \}/);
});

test('the content guide treats social credentials as admin-only secrets', async () => {
  const guide = await readContentGuide();

  assert.match(guide, /Credentials are hidden fields/);
  assert.match(guide, /never ask for,\s+print or write them through MCP/);
  assert.match(guide, /OAuth and secret changes/);
});

test('publishToSocial advertises all four channels including LinkedIn', () => {
  const tool = options.tools.publishToSocial;

  assert.match(tool.description, /LinkedIn/);
  assert.deepEqual(tool.input.properties.channel.enum, [
    'facebook',
    'instagram',
    'linkedin',
    'googleProfile',
  ]);
});

test('socialStatus reports Facebook, Instagram, LinkedIn, Google and email', async () => {
  const payload = {
    findGlobal: async () => ({
      meta: {
        facebook: {
          enabled: true,
          accessToken: 'meta-token',
          accountId: 'page-1',
          accountName: 'Facebook Page',
        },
        instagram: {
          enabled: true,
          accessToken: 'meta-token',
          accountId: 'ig-1',
          accountName: 'Instagram Account',
        },
      },
      linkedin: {
        enabled: true,
        accessToken: 'linkedin-token',
        accountId: 'company-1',
        accountName: 'LinkedIn Company',
      },
      googleProfile: {
        enabled: false,
        refreshToken: 'refresh-token',
        accountId: 'accounts/1/locations/2',
        accountName: 'Google Location',
      },
    }),
  };

  const response = await options.resources.socialStatus.handler({ req: { payload } });
  const status = JSON.parse(response.contents[0].text);

  assert.deepEqual(status.facebook, {
    enabled: true,
    connected: true,
    accountName: 'Facebook Page',
  });
  assert.equal(status.instagram.connected, true);
  assert.deepEqual(status.linkedin, {
    enabled: true,
    connected: true,
    accountName: 'LinkedIn Company',
  });
  assert.equal(status.googleProfile.connected, false);
  assert.equal(typeof status.email.configured, 'boolean');
  assert.equal(typeof status.email.enabled, 'boolean');
});

test('socialStatus treats a refresh-token-only Google profile as connected when enabled', async () => {
  const payload = {
    findGlobal: async () => ({
      meta: {},
      linkedin: {},
      googleProfile: {
        enabled: true,
        accessToken: '',
        refreshToken: 'refresh-token',
        accountId: 'accounts/1/locations/2',
        accountName: 'Google Location',
      },
    }),
  };

  const response = await options.resources.socialStatus.handler({ req: { payload } });
  const status = JSON.parse(response.contents[0].text);

  assert.equal(status.googleProfile.connected, true);
  assert.equal(status.facebook.connected, false);
  assert.equal(status.linkedin.connected, false);
});

test('socialStatus survives a missing Social Integration global', async () => {
  const payload = {
    findGlobal: async () => {
      throw new Error('not found');
    },
  };

  const response = await options.resources.socialStatus.handler({ req: { payload } });
  const status = JSON.parse(response.contents[0].text);

  assert.equal(status.facebook.connected, false);
  assert.equal(status.linkedin.connected, false);
  assert.equal(status.googleProfile.connected, false);
});

test('socialStatus resource description mentions LinkedIn', () => {
  assert.match(options.resources.socialStatus.description, /LinkedIn/);
});
