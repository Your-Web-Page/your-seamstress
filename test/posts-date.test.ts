import assert from 'node:assert/strict';
import test from 'node:test';
import { Posts } from '@/collections/Posts';

/** Find one named field anywhere in the collection's nested field tree. */
function findField(fields: any[], name: string): any {
  for (const field of fields) {
    if (field.name === name) return field;
    if (field.type === 'tabs') {
      for (const tab of field.tabs ?? []) {
        const found = findField(tab.fields ?? [], name);
        if (found) return found;
      }
    } else if (Array.isArray(field.fields)) {
      const found = findField(field.fields, name);
      if (found) return found;
    }
  }
  return null;
}

const isoDate = findField(Posts.fields as any[], 'isoDate');

test('the post date is required even though a custom validator is set', () => {
  assert.ok(isoDate, 'isoDate field is missing');
  assert.equal(isoDate.validate(undefined, {}), 'This field is required.');
  assert.equal(isoDate.validate('', {}), 'This field is required.');
  assert.equal(isoDate.validate('   ', {}), 'This field is required.');
});

test('padded dates are trimmed before they reach the stored value', () => {
  const hook = isoDate.hooks?.beforeValidate?.[0];
  assert.equal(typeof hook, 'function');
  const trimmed = hook({ value: ' 2026-12-02 ' });
  assert.equal(trimmed, '2026-12-02');
  assert.equal(isoDate.validate(trimmed, {}), true);
});

test('the post date only accepts a real YYYY-MM-DD day', () => {
  assert.equal(isoDate.validate('2026-12-02', {}), true);
  assert.equal(isoDate.validate('2024-02-29', {}), true);
  assert.match(isoDate.validate('2026-02-30', {}), /real date/);
  assert.match(isoDate.validate('2026-13-01', {}), /real date/);
  assert.match(isoDate.validate('2026-12-02T09:00:00-04:00', {}), /real date/);
  assert.match(isoDate.validate('December 2, 2026', {}), /real date/);
});