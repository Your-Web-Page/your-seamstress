import assert from 'node:assert/strict';
import test from 'node:test';
import { appleMapsPointUrl, googleMapsPointUrl, mapLinkUrl, resolveMapLocation, resolveParkingLocations } from '@abdulmalik813/yourweb-core/lib/maps/map';
import { appleMapsUrl, googleMapsUrl } from '@/content/seed/lib/map';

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

test('map pins require complete coordinates', () => {
  assert.deepEqual(resolveMapLocation({ latitude: 46.25, longitude: -63.15 }), {
    latitude: 46.25,
    longitude: -63.15,
  });
  assert.equal(resolveMapLocation({ latitude: 46.25 }), null);
  assert.equal(resolveMapLocation({ latitude: 100, longitude: -63.15 }), null);
  assert.equal(resolveMapLocation(null), null);
});

test('parking point links open the exact coordinates in each maps app', () => {
  const location = { latitude: 46.25, longitude: -63.15 };
  assert.equal(
    googleMapsPointUrl(location),
    'https://www.google.com/maps/search/?api=1&query=46.25,-63.15',
  );
  assert.equal(appleMapsPointUrl(location), 'https://maps.apple.com/?q=46.25,-63.15');
});

test('parking locations require a name and valid coordinates', () => {
  const locations = resolveParkingLocations([
    { id: 'rear-lot', name: ' Rear lot ', latitude: '46.25', longitude: -63.15, note: ' Enter from Kent Street. ' },
    { name: 'Out of range', latitude: 100, longitude: -63.15 },
    { name: '   ', latitude: 46.25, longitude: -63.15 },
    null,
  ]);

  assert.deepEqual(locations, [{
    id: 'rear-lot',
    name: 'Rear lot',
    latitude: 46.25,
    longitude: -63.15,
    note: 'Enter from Kent Street.',
  }]);
  assert.deepEqual(resolveParkingLocations(null), []);
});
