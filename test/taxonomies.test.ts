import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { coreCollections } from '@your-web-page/yourweb-core';
import { syncCollectionLabels } from '@your-web-page/yourweb-core/lib/site/collection-labels';
import { siteTaxonomies } from '@/collections/taxonomies';
import { siteGroups } from '@/content/groups';

function resolvedLabel(value: unknown): unknown {
  return typeof value === 'function' ? value({ i18n: {}, t: () => '' }) : value;
}

test('the site owns every taxonomy its group collections reference', () => {
  assert.deepEqual(
    siteTaxonomies.map((collection) => collection.slug),
    ['project-types', 'post-categories', 'testimonial-sources', 'faq-categories'],
  );

  // Core must keep only its system collections; a core upgrade can no longer
  // add or remove an editor-facing content type.
  for (const collection of siteTaxonomies) {
    assert.equal(
      coreCollections.some((core) => core.slug === collection.slug),
      false,
      `core still ships ${collection.slug}`,
    );
  }
});

test('taxonomy admin labels follow the Settings section alias', () => {
  syncCollectionLabels(null);
  const [projectTypes, postCategories, testimonialSources, faqCategories] = siteTaxonomies;

  assert.equal(resolvedLabel(projectTypes.labels?.singular), 'Project Type');
  assert.equal(resolvedLabel(postCategories.labels?.plural), 'Post Categories');
  assert.equal(resolvedLabel(testimonialSources.labels?.singular), 'Testimonial Source');
  assert.equal(resolvedLabel(faqCategories.labels?.plural), 'FAQ Categories');

  syncCollectionLabels({
    contentRoutes: {
      projects: { label: 'From the Shop', singularLabel: 'Piece', pluralLabel: 'Pieces' },
      posts: { label: 'Threads', singularLabel: 'Thread', pluralLabel: 'Threads' },
      testimonials: {
        label: 'Kind Words',
        singularLabel: 'Kind Word',
        pluralLabel: 'Kind Words',
      },
      faqs: { label: 'Answers', singularLabel: 'Question', pluralLabel: 'Questions' },
    },
  });

  assert.equal(resolvedLabel(projectTypes.labels?.singular), 'Piece Type');
  assert.equal(resolvedLabel(postCategories.labels?.plural), 'Thread Categories');
  assert.equal(resolvedLabel(testimonialSources.labels?.singular), 'Kind Word Source');
  assert.equal(resolvedLabel(faqCategories.labels?.plural), 'Question Categories');

  syncCollectionLabels(null);
});

test('each content group declares the taxonomy collections it owns', () => {
  assert.deepEqual(
    Object.fromEntries(
      siteGroups.map((group) => {
        const taxonomies = group.taxonomies;
        assert.ok(taxonomies, `${group.key} must declare taxonomies`);
        return [group.key, taxonomies.map((taxonomy) => taxonomy.slug)];
      }),
    ),
    {
      projects: ['project-types'],
      posts: ['post-categories'],
      services: [],
      testimonials: ['testimonial-sources'],
      faqs: ['faq-categories'],
    },
  );
});

test('the committed generated types cover the site-owned taxonomies', () => {
  const types = readFileSync(path.resolve('src/payload-types.ts'), 'utf8');

  assert.match(types, /declare module 'payload'/);
  for (const slug of ['project-types', 'post-categories', 'testimonial-sources', 'faq-categories']) {
    assert.ok(types.includes(`'${slug}'`), `generated types are missing ${slug}`);
  }
});
