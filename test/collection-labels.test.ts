import assert from 'node:assert/strict';
import test from 'node:test';
import {
  collectionLabels,
  syncCollectionLabels,
  type CollectionLabelKey,
} from '@abdulmalik813/yourweb-core/lib/site/collection-labels';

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
      projects: { label: 'Projects', singularLabel: 'Piece', pluralLabel: 'Pieces' },
      posts: { label: 'Posts', singularLabel: 'Article', pluralLabel: 'Articles' },
      services: { label: 'Offerings', singularLabel: 'Offering', pluralLabel: 'Offerings' },
      testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
      faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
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
      projects: { label: 'Projects' },
      posts: { label: 'Posts' },
      services: { label: 'Offerings' },
      testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
      faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
    },
  });

  assert.deepEqual(labelsFor('posts'), { plural: 'Posts', singular: 'Post' });
  assert.deepEqual(labelsFor('projects'), { plural: 'Projects', singular: 'Project' });
  assert.deepEqual(labelsFor('services'), { plural: 'Services', singular: 'Service' });
});

test('blank or missing Settings labels fall back per collection', () => {
  syncCollectionLabels({
    contentRoutes: {
      projects: { label: 'Projects', singularLabel: '  ', pluralLabel: '' },
      posts: { label: 'Posts' },
    },
  });

  assert.deepEqual(labelsFor('posts'), { plural: 'Posts', singular: 'Post' });
  assert.deepEqual(labelsFor('projects'), { plural: 'Projects', singular: 'Project' });
  assert.deepEqual(labelsFor('services'), { plural: 'Services', singular: 'Service' });
});
