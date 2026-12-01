import assert from 'node:assert/strict';
import test from 'node:test';
import { ensurePublishingDefaults } from '@/payload/publishing-defaults';
import { COMPANY } from '@/content/seed/company';
import {
  POST_PUBLISHING_PLACEMENTS,
  PROJECT_PUBLISHING_PLACEMENTS,
  PUBLISHING_DEFAULTS_VERSION,
} from '@/content/seed/globals';
import { MACROS } from '@/content/seed/macros';

function fakePayload(seedState: Record<string, any> = {}) {
  const state: Record<string, any> = {
    settings: { id: 'settings-1' },
    'social-integration': { email: { enabled: true } },
    ...seedState,
  };
  const updates: Array<{ slug: string; data: any }> = [];
  const created: any[] = [];

  const payload: any = {
    findGlobal: async ({ slug }: { slug: string }) => state[slug] ?? null,
    updateGlobal: async ({ slug, data }: { slug: string; data: any }) => {
      updates.push({ slug, data });
      state[slug] = { ...(state[slug] ?? {}), ...data };
      return state[slug];
    },
    find: async () => ({ docs: [] }),
    create: async (args: any) => {
      created.push(args);
      return { id: 'macro-1', ...args.data };
    },
    logger: { info: () => {}, error: () => {} },
  };

  return { created, payload, state, updates };
}

test('creates every group with all socials enabled and seeded copy', async () => {
  const { created, payload, state } = fakePayload();

  await ensurePublishingDefaults(payload);

  const posts = state['publishing-posts'];
  const projects = state['publishing-projects'];
  assert.ok(posts, 'Posts publishing page');
  assert.ok(projects, 'Projects publishing page');

  assert.equal(posts.enabled, true);
  assert.equal(posts.defaultsVersion, PUBLISHING_DEFAULTS_VERSION);
  for (const [field, seeded] of Object.entries(POST_PUBLISHING_PLACEMENTS)) {
    assert.equal(posts[field].enabled, true, `Posts ${field} enabled`);
    const text = (seeded as { text?: string }).text;
    if (text) assert.equal(posts[field].text, text, `Posts ${field} copy`);
  }
  assert.equal(posts.email.enabled, true);
  assert.equal(posts.email.fromName, COMPANY.seoName);
  assert.equal(posts.email.fromEmail, COMPANY.email);

  assert.equal(projects.enabled, true);
  assert.equal(projects.defaultsVersion, PUBLISHING_DEFAULTS_VERSION);
  for (const [field, seeded] of Object.entries(PROJECT_PUBLISHING_PLACEMENTS)) {
    assert.equal(projects[field].enabled, true, `Projects ${field} enabled`);
    const text = (seeded as { text?: string }).text;
    if (text) {
      assert.equal(projects[field].text, text, `Projects ${field} copy`);
    }
  }

  assert.equal(created.length, 1);
  assert.equal(created[0].collection, 'macros');
  assert.equal(created[0].data.key, 'site-name');
  assert.equal(created[0].data.value, COMPANY.seoName);
  assert.deepEqual(
    created[0].data,
    MACROS.find((macro) => macro.key === 'site-name'),
  );
});

test('a fresh database is left to the seed', async () => {
  for (const settings of [null, {}, { id: null }]) {
    const { created, payload, updates } = fakePayload({ settings });

    await ensurePublishingDefaults(payload);

    assert.deepEqual(updates, [], `no updates for ${JSON.stringify(settings)}`);
    assert.deepEqual(created, [], `no macro for ${JSON.stringify(settings)}`);
  }
});

test('opens the site-wide email switch on an existing database', async () => {
  const { payload, state, updates } = fakePayload({
    'social-integration': { email: { enabled: false } },
  });

  await ensurePublishingDefaults(payload);

  assert.equal(state['social-integration'].email.enabled, true);
  assert.ok(
    updates.some(
      (update) =>
        update.slug === 'social-integration' && update.data.email.enabled === true,
    ),
    'site-wide email switch updated',
  );
});

test('existing copy, images and a newer version are preserved', async () => {
  const { created, payload, state, updates } = fakePayload({
    'publishing-posts': {
      defaultsVersion: 0,
      facebookFeed: {
        enabled: false,
        image: { id: 'image-1' },
        text: 'Custom Facebook copy',
      },
      email: {
        enabled: false,
        fromEmail: 'studio@example.ca',
        template: '<p>Custom template</p>',
      },
    },
  });

  await ensurePublishingDefaults(payload);

  const posts = state['publishing-posts'];
  assert.equal(posts.facebookFeed.enabled, true);
  assert.equal(posts.facebookFeed.text, 'Custom Facebook copy');
  assert.deepEqual(posts.facebookFeed.image, { id: 'image-1' });
  assert.equal(posts.email.enabled, true);
  assert.equal(posts.email.fromEmail, 'studio@example.ca');
  assert.equal(posts.email.fromName, COMPANY.seoName);
  assert.equal(posts.email.template, '<p>Custom template</p>');
  assert.equal(posts.defaultsVersion, PUBLISHING_DEFAULTS_VERSION);
  assert.equal(created.length, 1);

  // Both groups are now marked, so another boot writes nothing.
  updates.length = 0;
  await ensurePublishingDefaults(payload);
  assert.deepEqual(updates, []);
});
