import assert from 'node:assert/strict';
import test from 'node:test';
import { stampPublishDate } from '@/collections/posts/hooks';

test('the display date follows a date chosen on create', () => {
  const result = stampPublishDate({
    operation: 'create',
    data: { isoDate: '2026-07-04', publishDate: 'something else' },
    originalDoc: null,
  } as any);

  assert.equal(result.publishDate, 'July 4, 2026');
});

test('editing the iso date updates the display date', () => {
  const result = stampPublishDate({
    operation: 'update',
    data: { isoDate: '2026-12-02', _status: 'published' },
    originalDoc: { isoDate: '2026-07-04', publishDate: 'July 4, 2026', _status: 'published' },
  } as any);

  assert.equal(result.publishDate, 'December 2, 2026');
});

test('an unchanged date keeps a deliberately custom label', () => {
  const result = stampPublishDate({
    operation: 'update',
    data: { isoDate: '2026-07-04', publishDate: 'Summer 2026', _status: 'published' },
    originalDoc: { isoDate: '2026-07-04', publishDate: 'Summer 2026', _status: 'published' },
  } as any);

  assert.equal(result.publishDate, 'Summer 2026');
});

test('publishing without a date stamps today in the site timezone', () => {
  const result = stampPublishDate({
    operation: 'update',
    data: { _status: 'published' },
    originalDoc: { _status: 'draft' },
  } as any);

  assert.match(result.isoDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(result.publishDate);
});