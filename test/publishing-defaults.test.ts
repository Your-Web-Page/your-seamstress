import assert from 'node:assert/strict';
import test from 'node:test';
import { ensurePublishingDefaults } from '@/payload/publishing-defaults';
import { COMPANY } from '@/content/seed/company';
import {
  POST_PUBLISHING_PLACEMENTS,
  PROJECT_PUBLISHING_PLACEMENTS,
  PUBLISHING_DEFAULTS_VERSION,
} from '@/content/seed/globals';

function fakePayload(seedState: Record<string, any> = {}) {
  const state: Record<string, any> = { settings: { id: 'settings-1' }, ...seedState };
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
  assert.equal(posts.facebookFeed.enabled, true);
  assert.equal(posts.facebookFeed.text, POST_PUBLISHING_PLACEMENTS.facebookFeed.text);
  assert.equal(posts.facebookStory.enabled, true);
  assert.equal(posts.instagramFeed.text, POST_PUBLISHING_PLACEMENTS.instagramFeed.text);
  assert.equal(posts.instagramStory.enabled, true);
  assert.equal(posts.googleUpdates.text, POST_PUBLISHING_PLACEMENTS.googleUpdates.text);
  assert.equal(posts.linkedinFeed.text, POST_PUBLISHING_PLACEMENTS.linkedinFeed.text);
  assert.equal(posts.email.enabled, true);
  assert.equal(posts.email.fromName, COMPANY.seoName);
  assert.equal(posts.email.fromEmail, COMPANY.email);

  assert.equal(projects.enabled, true);
  assert.equal(projects.defaultsVersion, PUBLISHING_DEFAULTS_VERSION);
  assert.equal(
    projects.facebookFeed.text,
    PROJECT_PUBLISHING_PLACEMENTS.facebookFeed.text,
  );
  assert.equal(projects.facebookStory.enabled, true);
  assert.equal(projects.instagramStory.enabled, true);
  assert.equal(projects.googleUpdates.enabled, true);
  assert.equal(projects.googleUpdates.text, PROJECT_PUBLISHING_PLACEMENTS.googleUpdates.text);
  assert.equal(projects.googlePhotos.enabled, true);
  assert.equal(projects.googlePhotos.text, PROJECT_PUBLISHING_PLACEMENTS.googlePhotos.text);
  assert.equal(projects.linkedinFeed.text, PROJECT_PUBLISHING_PLACEMENTS.linkedinFeed.text);

  assert.equal(created.length, 1);
  assert.equal(created[0].collection, 'macros');
  assert.equal(created[0].data.key, 'site-name');
  assert.equal(created[0].data.value, COMPANY.seoName);
});

test('a fresh database is left to the seed', async () => {
  for (const settings of [null, {}, { id: null }]) {
    const { created, payload, updates } = fakePayload({ settings });

    await ensurePublishingDefaults(payload);

    assert.deepEqual(updates, [], `no updates for ${JSON.stringify(settings)}`);
    assert.deepEqual(created, [], `no macro for ${JSON.stringify(settings)}`);
  }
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
