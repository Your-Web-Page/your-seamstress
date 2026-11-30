import assert from 'node:assert/strict';
import test from 'node:test';
import { POST_CATEGORIES, POSTS } from '@/content/seed/posts';
import { lexicalToPlainText } from '@abdulmalik813/yourweb-core/lib/lexical/text';
import { sectionsToLexical } from '@abdulmalik813/yourweb-core/payload/seed/lib/lexical';

const CATEGORIES = new Set(POST_CATEGORIES.filter((category) => category !== 'All'));

test('seed posts are present with unique URL identifiers', () => {
  assert.ok(POSTS.length > 0);
  const slugs = POSTS.map((post) => post.slug);

  assert.equal(new Set(slugs).size, POSTS.length);
  for (const slug of slugs) {
    assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
});

test('seed post categories are unique and non-empty', () => {
  const categories = CATEGORIES;

  assert.ok(categories.size > 0);
  assert.equal(categories.size, POST_CATEGORIES.filter((category) => category !== 'All').length);
  for (const category of categories) {
    assert.ok(category.trim(), 'category label');
  }
});

test('post publication dates are unique and labels match their ISO dates', () => {
  assert.equal(new Set(POSTS.map((post) => post.isoDate)).size, POSTS.length);

  for (const post of POSTS) {
    assert.match(post.isoDate, /^\d{4}-\d{2}-\d{2}$/, `${post.slug} iso date`);

    const date = new Date(`${post.isoDate}T00:00:00Z`);
    assert.ok(Number.isFinite(date.getTime()), `${post.slug} valid date`);
    assert.equal(date.toISOString().slice(0, 10), post.isoDate, `${post.slug} calendar date`);

    const label = new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
    assert.equal(post.publishDate, label, `${post.slug} publish date`);
  }
});

test('every post has complete seed copy and a valid category', () => {
  for (const post of POSTS) {
    assert.ok(post.title.trim(), `${post.slug} title`);
    assert.ok(post.metaTitle.trim(), `${post.slug} meta title`);
    assert.ok(post.metaDescription.trim(), `${post.slug} meta description`);
    assert.ok(post.excerpt.trim(), `${post.slug} excerpt`);
    assert.ok(CATEGORIES.has(post.category), `${post.slug} category`);
    assert.ok(post.tags.length > 0, `${post.slug} tags`);
    for (const tag of post.tags) assert.ok(tag.trim(), `${post.slug} tag`);
    assert.ok(post.sections.length > 0, `${post.slug} sections`);
    assert.ok(post.readTime >= 1, `${post.slug} read time`);

    for (const section of post.sections) {
      const hasContent =
        Boolean(section.heading?.trim()) ||
        Boolean(section.paragraphs?.some((paragraph) => paragraph.trim())) ||
        Boolean(section.bullets?.some((bullet) => bullet.trim()));
      assert.ok(hasContent, `${post.slug} section content`);
    }
  }
});

test('every post converts to rich text for the seed', () => {
  for (const post of POSTS) {
    const content = sectionsToLexical(post.sections);
    assert.ok(
      lexicalToPlainText(content).trim().length > 0,
      `${post.slug} should convert to article copy`,
    );
  }
});
