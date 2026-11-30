import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveImageUrl, withCacheBuster } from '@your-web-page/yourweb-core/lib/media/media';
import { resolveMediaForDisplay } from '@your-web-page/yourweb-core/lib/media/media';

test('prefers Payload 4 variants over the full-size original', () => {
  const media = {
    url: '/api/media/file/photo.jpg?prefix=media',
    width: 4000,
    height: 3000,
    variants: {
      medium: { url: '/api/media/file/photo-900x675.jpg', width: 900, height: 675 },
      large: { url: '/api/media/file/photo-1400x1050.jpg', width: 1400, height: 1050 },
    },
  };

  const card = resolveMediaForDisplay(media, 'card');
  assert.equal(card.src, '/api/media/file/photo-900x675.jpg');
  assert.equal(card.width, 900);

  const wide = resolveMediaForDisplay(media, 'wide');
  assert.equal(wide.src, '/api/media/file/photo-1400x1050.jpg');

  assert.equal(resolveImageUrl(media, 'medium'), '/api/media/file/photo-900x675.jpg');
});

test('falls back to the legacy sizes field and then to the original', () => {
  const legacy = {
    url: '/api/media/file/legacy.jpg',
    sizes: { medium: { url: '/api/media/file/legacy-900x600.jpg', width: 900, height: 600 } },
  };
  assert.equal(resolveMediaForDisplay(legacy, 'card').src, '/api/media/file/legacy-900x600.jpg');

  const unsized = { url: '/api/media/file/unsized.jpg', width: 1200, height: 800 };
  const card = resolveMediaForDisplay(unsized, 'card');
  assert.equal(card.src, '/api/media/file/unsized.jpg');
  assert.equal(card.width, 1200);
});

test('keeps Payload media paths relative to the current origin', () => {
  const previousAppUrl = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'http://localhost:3001';

  try {
    assert.equal(
      resolveImageUrl({ url: '/api/media/file/image.jpeg?prefix=media' }, 'medium'),
      '/api/media/file/image.jpeg?prefix=media',
    );
    assert.equal(
      resolveImageUrl({ url: 'http://localhost:3001/api/media/file/image.jpeg?prefix=media' }, 'medium'),
      '/api/media/file/image.jpeg?prefix=media',
    );
  } finally {
    if (previousAppUrl === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previousAppUrl;
  }
});

test('preserves absolute media URLs for external storage', () => {
  assert.equal(
    resolveImageUrl({ url: 'https://cdn.example.com/image.jpeg' }, 'medium'),
    'https://cdn.example.com/image.jpeg',
  );
});

test('withCacheBuster merges the version into an existing query string', () => {
  const url = withCacheBuster('/api/media/file/photo.jpg?prefix=media', '2026-11-23T12:00:00.000Z');
  assert.ok(url);
  const parsed = new URL(url, 'http://localhost');
  assert.equal(parsed.pathname, '/api/media/file/photo.jpg');
  assert.equal(parsed.searchParams.get('prefix'), 'media');
  assert.equal(parsed.searchParams.get('v'), '2026-11-23T12:00:00.000Z');
  assert.ok(!url.includes('?v='), 'must not append a second question mark');
});

test('withCacheBuster adds the version when there is no query string', () => {
  assert.equal(withCacheBuster('/api/media/file/photo.jpg', '2026-11-23'), '/api/media/file/photo.jpg?v=2026-11-23');
});

test('withCacheBuster leaves a URL without updatedAt untouched', () => {
  assert.equal(withCacheBuster('/api/media/file/photo.jpg?prefix=media', null), '/api/media/file/photo.jpg?prefix=media');
  assert.equal(withCacheBuster(null, '2026-11-23'), null);
});

test('normalises a media URL served by this app from any host', () => {
  assert.equal(
    resolveImageUrl({ url: 'http://localhost:9999/api/media/file/photo.jpg?prefix=media' }, 'medium'),
    '/api/media/file/photo.jpg?prefix=media',
  );
});
