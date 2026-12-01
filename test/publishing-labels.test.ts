import assert from 'node:assert/strict';
import test from 'node:test';
import { syncCollectionLabels } from '@your-web-page/yourweb-core/lib/site/collection-labels';
import { withPublishingLabels } from '@/payload/publishing-labels';

function labelOf(global: any): string {
  return typeof global.label === 'function' ? global.label() : global.label;
}

function globals() {
  return withPublishingLabels([
    { slug: 'publishing-posts', label: 'Posts publishing', fields: [] },
    { slug: 'publishing-projects', label: 'Projects publishing', fields: [] },
    { slug: 'publishing-exhibition', label: 'Exhibition publishing', fields: [] },
    { slug: 'settings', label: 'Settings', fields: [] },
  ] as any);
}

test('every publishing page follows the alias from Settings', () => {
  syncCollectionLabels({
    contentRoutes: {
      posts: { label: 'Threads' },
      projects: { label: 'From the Shop' },
    },
  });

  const [posts, projects, siteCollection, settings] = globals();
  assert.equal(labelOf(posts), 'Threads publishing');
  assert.equal(labelOf(projects), 'From the Shop publishing');
  // Both pages sit under one Publishing group, so no natural-name heading
  // contradicts the aliased item.
  assert.equal(posts.admin?.group, 'Publishing');
  assert.equal(projects.admin?.group, 'Publishing');
  // A site collection keeps its own definition label.
  assert.equal(labelOf(siteCollection), 'Exhibition publishing');
  assert.equal(labelOf(settings), 'Settings');

  syncCollectionLabels(null);
});

test('publishing pages fall back to their natural names', () => {
  syncCollectionLabels(null);

  const [posts, projects] = globals();
  assert.equal(labelOf(posts), 'Posts publishing');
  assert.equal(labelOf(projects), 'Projects publishing');
});
