import assert from 'node:assert/strict';
import test from 'node:test';
import { syncCollectionLabels } from '@your-web-page/yourweb-core/lib/site/collection-labels';
import { withPublishingLabels } from '@/payload/publishing-labels';

function labelOf(global: any): string {
  return typeof global.label === 'function' ? global.label() : global.label;
}

function globals() {
  return withPublishingLabels([
    { slug: 'publishing-projects', label: 'Projects publishing', fields: [] },
    { slug: 'publishing-posts', label: 'Posts publishing', fields: [] },
    { slug: 'settings', label: 'Settings', fields: [] },
  ] as any);
}

test('the Projects publishing page follows the alias from Settings', () => {
  syncCollectionLabels({
    contentRoutes: { projects: { label: 'From the Shop' } },
  });

  const [projects, posts, settings] = globals();
  assert.equal(labelOf(projects), 'From the Shop publishing');
  // Other publishing pages and globals keep their own labels.
  assert.equal(labelOf(posts), 'Posts publishing');
  assert.equal(labelOf(settings), 'Settings');

  syncCollectionLabels(null);
});

test('the Projects publishing page falls back to its natural name', () => {
  syncCollectionLabels(null);

  const [projects] = globals();
  assert.equal(labelOf(projects), 'Projects publishing');
});
