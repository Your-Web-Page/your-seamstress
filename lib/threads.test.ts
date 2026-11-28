import assert from 'node:assert/strict';
import test from 'node:test';
import { THREAD_CATEGORIES, THREADS } from '../data/threads';
import { lexicalToPlainText } from './lexical/text';
import { sectionsToLexical } from './seed/lexical';

test('the seed has between twenty and thirty threads', () => {
  assert.ok(THREADS.length >= 20, `expected at least 20 threads, found ${THREADS.length}`);
  assert.ok(THREADS.length <= 30, `expected at most 30 threads, found ${THREADS.length}`);
});

test('thread slugs and publication dates are unique', () => {
  assert.equal(new Set(THREADS.map((thread) => thread.slug)).size, THREADS.length);
  assert.equal(new Set(THREADS.map((thread) => thread.isoDate)).size, THREADS.length);
});

test('publish date labels match their ISO dates', () => {
  for (const thread of THREADS) {
    const [year, month, day] = thread.isoDate.split('-').map(Number);
    const label = new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(Date.UTC(year, month - 1, day)));
    assert.equal(thread.publishDate, label, `${thread.slug} publish date`);
  }
});

test('every thread has complete seed copy and a known category', () => {
  for (const thread of THREADS) {
    assert.ok(thread.title.trim(), `${thread.slug} title`);
    assert.ok(thread.metaTitle.trim(), `${thread.slug} meta title`);
    assert.ok(thread.metaDescription.trim(), `${thread.slug} meta description`);
    assert.ok(thread.excerpt.trim(), `${thread.slug} excerpt`);
    assert.ok(THREAD_CATEGORIES.includes(thread.category), `${thread.slug} category`);
    assert.ok(thread.tags.length >= 2, `${thread.slug} tags`);
    assert.ok(thread.sections.length >= 3, `${thread.slug} sections`);
    assert.ok(thread.readTime >= 1, `${thread.slug} read time`);
    assert.match(thread.isoDate, /^\d{4}-\d{2}-\d{2}$/, `${thread.slug} iso date`);
  }
});

test('every thread converts to substantial rich text for the seed', () => {
  for (const thread of THREADS) {
    const content = sectionsToLexical(thread.sections);
    assert.ok(
      lexicalToPlainText(content).length > 200,
      `${thread.slug} should have substantial article copy`,
    );
  }
});
