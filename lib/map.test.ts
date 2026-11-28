import assert from 'node:assert/strict';
import test from 'node:test';
import { appleMapsUrl, googleMapsUrl, mapLinkUrl } from './map';

test('map links come from full http(s) URLs', () => {
  assert.equal(
    mapLinkUrl(' https://www.google.com/maps/dir/?api=1&destination=46.25,-63.15 '),
    'https://www.google.com/maps/dir/?api=1&destination=46.25,-63.15',
  );
  assert.equal(
    mapLinkUrl('https://maps.apple.com/?daddr=46.25,-63.15&dirflg=d'),
    'https://maps.apple.com/?daddr=46.25,-63.15&dirflg=d',
  );
});

test('map links reject unsafe or incomplete values', () => {
  assert.equal(mapLinkUrl(''), null);
  assert.equal(mapLinkUrl(null), null);
  assert.equal(mapLinkUrl('/maps'), null);
  assert.equal(mapLinkUrl('javascript:alert(1)'), null);
});

test('seed helpers build the initial Map block links from the shop pin', () => {
  const location = { latitude: 46.25, longitude: -63.15 };
  assert.match(googleMapsUrl(location), /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=46\.25,-63\.15$/);
  assert.equal(appleMapsUrl(location), 'https://maps.apple.com/?daddr=46.25,-63.15&dirflg=d');
});
