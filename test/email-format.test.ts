import assert from 'node:assert/strict';
import test from 'node:test';
import { formatEmailDate, formatEmailTime } from '@abdulmalik813/yourweb-core/lib/email/format';

test('formats the form date input as readable email copy', () => {
  assert.equal(formatEmailDate('2026-12-04'), 'Friday, December 4, 2026');
  assert.equal(formatEmailDate('2027-01-01'), 'Friday, January 1, 2027');
});

test('formats the form time input as readable email copy', () => {
  assert.equal(formatEmailTime('09:30'), '9:30 a.m.');
  assert.equal(formatEmailTime('14:00'), '2:00 p.m.');
  assert.equal(formatEmailTime('00:05'), '12:05 a.m.');
  assert.equal(formatEmailTime('12:00'), '12:00 p.m.');
});

test('unexpected or empty values pass through unchanged', () => {
  assert.equal(formatEmailDate(''), '');
  assert.equal(formatEmailDate('next Friday'), 'next Friday');
  assert.equal(formatEmailDate('2026-13-40'), '2026-13-40');
  assert.equal(formatEmailTime(''), '');
  assert.equal(formatEmailTime('morning'), 'morning');
  assert.equal(formatEmailTime('25:00'), '25:00');
});
