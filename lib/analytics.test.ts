import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeGaMeasurementId } from './analytics';

test('normalizes valid GA4 measurement IDs', () => {
  assert.equal(normalizeGaMeasurementId(' G-ABC123 '), 'G-ABC123');
  assert.equal(normalizeGaMeasurementId('g-test12345'), 'G-TEST12345');
});

test('rejects empty and non-GA4 measurement IDs', () => {
  assert.equal(normalizeGaMeasurementId(''), '');
  assert.equal(normalizeGaMeasurementId(null), '');
  assert.equal(normalizeGaMeasurementId('UA-12345-1'), '');
  assert.equal(normalizeGaMeasurementId('G-'), '');
  assert.equal(normalizeGaMeasurementId('G-ABC 123'), '');
});
