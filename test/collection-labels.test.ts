import assert from 'node:assert/strict';
import test from 'node:test';
import {
  collectionLabels,
  syncCollectionLabels,
  type CollectionLabelKey,
} from '../src/lib/site/collection-labels';

function labelsFor(key: CollectionLabelKey) {
  const labels = collectionLabels(key);
  return {
    plural: typeof labels.plural === 'function' ? labels.plural() : labels.plural,
    singular: typeof labels.singular === 'function' ? labels.singular() : labels.singular,
  };
}

test('content collection labels fall back to natural names', () => {
  syncCollectionLabels(null);

  assert.deepEqual(labelsFor('posts'), { plural: 'Posts', singular: 'Post' });
  assert.deepEqual(labelsFor('projects'), { plural: 'Projects', singular: 'Project' });
  assert.deepEqual(labelsFor('services'), { plural: 'Services', singular: 'Service' });
});

test('collection labels follow Settings singular and plural labels', () => {
  const plural = collectionLabels('posts').plural;
  const singular = collectionLabels('posts').singular;
  syncCollectionLabels({
    contentRoutes: {
      projects: { label: 'Gallery', singularLabel: 'Piece', pluralLabel: 'Pieces' },
      posts: { label: 'Threads', singularLabel: 'Article', pluralLabel: 'Articles' },
      services: { label: 'Offerings', singularLabel: 'Offering', pluralLabel: 'Offerings' },
    },
  });

  assert.equal(typeof plural === 'function' ? plural() : plural, 'Articles');
  assert.equal(typeof singular === 'function' ? singular() : singular, 'Article');
  assert.deepEqual(labelsFor('posts'), { plural: 'Articles', singular: 'Article' });
  assert.deepEqual(labelsFor('projects'), { plural: 'Pieces', singular: 'Piece' });
  assert.deepEqual(labelsFor('services'), { plural: 'Offerings', singular: 'Offering' });
});

test('public section labels do not rename the admin collections', () => {
  syncCollectionLabels({
    contentRoutes: {
      projects: { label: 'Gallery' },
      posts: { label: 'Threads' },
      services: { label: 'Offerings' },
    },
  });

  assert.deepEqual(labelsFor('posts'), { plural: 'Posts', singular: 'Post' });
  assert.deepEqual(labelsFor('projects'), { plural: 'Projects', singular: 'Project' });
  assert.deepEqual(labelsFor('services'), { plural: 'Services', singular: 'Service' });
});

test('blank or missing Settings labels fall back per collection', () => {
  syncCollectionLabels({
    contentRoutes: {
      projects: { label: 'Gallery', singularLabel: '  ', pluralLabel: '' },
      posts: { label: 'Threads' },
    },
  });

  assert.deepEqual(labelsFor('posts'), { plural: 'Posts', singular: 'Post' });
  assert.deepEqual(labelsFor('projects'), { plural: 'Projects', singular: 'Project' });
  assert.deepEqual(labelsFor('services'), { plural: 'Services', singular: 'Service' });
});
