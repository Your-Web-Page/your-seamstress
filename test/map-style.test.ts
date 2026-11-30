import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeMapStyle } from '@abdulmalik813/yourweb-core/lib/maps/map';

const style = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'road_shield_us',
      type: 'symbol',
      filter: [
        'all',
        ['<=', ['get', 'ref_length'], 6],
        ['match', ['geometry-type'], ['LineString'], true, false],
        ['==', ['get', 'network'], 'us-highway'],
      ],
    },
    { id: 'background', type: 'background', paint: { 'background-color': '#fff' } },
    { id: 'road_rank', type: 'line', filter: ['>=', ['get', 'rank'], 12] },
    { id: 'literal', type: 'line', filter: ['all', ['<', 4, 6]] },
  ],
};

test('nullable property comparisons get a numeric fallback', () => {
  const sanitized = sanitizeMapStyle(style);

  assert.deepEqual((sanitized.layers as any[])[0].filter, [
    'all',
    ['<=', ['to-number', ['get', 'ref_length'], 1e15], 6],
    ['match', ['geometry-type'], ['LineString'], true, false],
    ['==', ['get', 'network'], 'us-highway'],
  ]);
  assert.deepEqual((sanitized.layers as any[])[2].filter, [
    '>=',
    ['to-number', ['get', 'rank'], -1e15],
    12,
  ]);
});

test('filters without property comparisons and other layer keys are untouched', () => {
  const sanitized = sanitizeMapStyle(style);

  assert.deepEqual((sanitized.layers as any[])[3].filter, ['all', ['<', 4, 6]]);
  assert.deepEqual((sanitized.layers as any[])[1], style.layers[1]);
  assert.equal((sanitized as any).version, 8);
});

test('the original style object is not mutated', () => {
  const snapshot = JSON.stringify(style);
  sanitizeMapStyle(style);
  assert.equal(JSON.stringify(style), snapshot);
});

test('styles without layers are returned unchanged', () => {
  const empty = { version: 8 };
  assert.deepEqual(sanitizeMapStyle(empty), empty);
});
