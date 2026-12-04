import assert from 'node:assert/strict';
import test from 'node:test';
import type { GlobalConfig } from 'payload';
import {
  LIVE_EDITING_SLUG,
  SITE_TOOLS_COMPONENT,
  extendSiteGlobals,
} from '../src/payload/site-globals';

/**
 * The rebinding runs on core's assembled globals. These fixtures copy the
 * shapes that matter: a UI field for the dashboard, a UI field nested in a
 * Settings tab, and the live-editing global.
 */
function fixtureGlobals(): GlobalConfig[] {
  return [
    {
      slug: 'site-tools',
      fields: [
        {
          type: 'ui',
          name: 'tools',
          admin: {
            components: {
              Field: '@your-web-page/yourweb-core/payload/components/admin/SiteTools#SiteTools',
            },
          },
        },
      ],
    },
    {
      slug: 'settings',
      fields: [
        {
          type: 'tabs',
          tabs: [
            {
              label: 'Content',
              fields: [
                { name: 'brand', type: 'text' },
                { type: 'ui', name: 'seedTool' },
              ],
            },
          ],
        },
      ],
    },
    { slug: LIVE_EDITING_SLUG, fields: [{ name: 'enabled', type: 'checkbox' }] },
    { slug: 'navigation', fields: [] },
  ] as unknown as GlobalConfig[];
}

function bySlug(globals: GlobalConfig[], slug: string): GlobalConfig {
  const found = globals.find((global) => global.slug === slug);
  assert.ok(found, `expected a ${slug} global`);
  return found;
}

test('the site dashboard replaces core Site tools markup', () => {
  const [siteTools] = extendSiteGlobals(fixtureGlobals());
  assert.ok(JSON.stringify(siteTools.fields).includes(SITE_TOOLS_COMPONENT));
  assert.ok(
    !JSON.stringify(siteTools.fields).includes(
      '@your-web-page/yourweb-core/payload/components/admin/SiteTools',
    ),
    'core dashboard component must not stay bound',
  );
});

test('the seed and cache panel leaves Settings', () => {
  const settings = bySlug(extendSiteGlobals(fixtureGlobals()), 'settings');
  const serialized = JSON.stringify(settings.fields);
  assert.ok(!serialized.includes('seedTool'), 'seedTool must be removed');
  assert.ok(serialized.includes('"brand"'), 'other Settings fields must stay');
});

test('the live-editing global leaves the sidebar but stays registered', () => {
  const liveEditing = bySlug(extendSiteGlobals(fixtureGlobals()), LIVE_EDITING_SLUG);
  assert.equal(liveEditing.admin?.hidden, true);
  assert.ok(JSON.stringify(liveEditing.fields).includes('"enabled"'));
});

test('globals the dashboard does not own are returned untouched', () => {
  const globals = fixtureGlobals();
  const extended = extendSiteGlobals(globals);
  assert.notEqual(extended, globals, 'the input array must not be reused');
  assert.equal(bySlug(extended, 'navigation'), bySlug(globals, 'navigation'));
});
