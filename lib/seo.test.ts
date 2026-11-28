import test from 'node:test';
import assert from 'node:assert/strict';
import { livePreviewUrl } from './live-preview';
import { canonicalPagePath, canonicalPageSlug, canonicalPublicHref, projectPath } from './routes';
import { buildCanonicalUrl, buildPageMetadata, buildSeoTitle, getAllSitemapEntries, getBaseUrl } from './seo';
import { getServerSideURL } from './get-url';

test('canonical URLs use the configured application URL', () => {
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';
  assert.equal(buildCanonicalUrl('/about'), 'https://example.com/about');
  assert.equal(buildCanonicalUrl('/'), 'https://example.com');
});


test('getServerSideURL resolves NEXT_PUBLIC_SERVER_URL', () => {
  const prevApp = process.env.NEXT_PUBLIC_SERVER_URL;

  process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca/';

  assert.equal(getServerSideURL(), 'https://yourseamstress.ca');

  if (prevApp === undefined) {
    delete process.env.NEXT_PUBLIC_SERVER_URL;
  } else {
    process.env.NEXT_PUBLIC_SERVER_URL = prevApp;
  }
});

test('page metadata uses the Settings image as a fallback and prefers a page image', () => {
  const previousServerUrl = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca';

  try {
    const fallbackMetadata = buildPageMetadata({
      title: 'Contact',
      description: 'Contact us',
      path: '/contact',
      fallbackImage: { url: '/api/media/file/default.jpg' },
    });
    assert.ok(JSON.stringify(fallbackMetadata).includes('https://yourseamstress.ca/api/media/file/default.jpg'));

    const pageMetadata = buildPageMetadata({
      title: 'Contact',
      description: 'Contact us',
      path: '/contact',
      image: { url: '/api/media/file/contact.jpg' },
      fallbackImage: { url: '/api/media/file/default.jpg' },
    });
    assert.ok(JSON.stringify(pageMetadata).includes('https://yourseamstress.ca/api/media/file/contact.jpg'));
    assert.equal(JSON.stringify(pageMetadata).includes('default.jpg'), false);
  } finally {
    if (previousServerUrl === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previousServerUrl;
  }
});

test('buildSeoTitle adds the company name once', () => {
  assert.equal(buildSeoTitle('About', 'Your Seamstress'), 'About | Your Seamstress');
  assert.equal(buildSeoTitle('About | Your Seamstress', 'Your Seamstress'), 'About | Your Seamstress');
  assert.equal(buildSeoTitle('About', ''), 'About');
  assert.equal(buildSeoTitle('  About  ', null), 'About');
});

test('social metadata appends the company name to the page title', () => {
  const previousServerUrl = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca';

  try {
    const metadata = buildPageMetadata({
      title: 'Contact',
      brand: 'Your Seamstress',
      description: 'Contact us',
      path: '/contact',
    });
    assert.deepEqual(metadata.title, { absolute: 'Contact | Your Seamstress' });
    assert.equal(metadata.openGraph?.title, 'Contact | Your Seamstress');
    assert.equal(metadata.twitter?.title, 'Contact | Your Seamstress');
    assert.equal(metadata.openGraph?.siteName, 'Your Seamstress');

    const alreadyBranded = buildPageMetadata({
      title: 'Contact | Your Seamstress',
      brand: 'Your Seamstress',
      description: 'Contact us',
      path: '/contact',
    });
    assert.deepEqual(alreadyBranded.title, { absolute: 'Contact | Your Seamstress' });
    assert.equal(alreadyBranded.openGraph?.title, 'Contact | Your Seamstress');
  } finally {
    if (previousServerUrl === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previousServerUrl;
  }
});

test('livePreviewUrl stays on the current origin', () => {
  const previewUrl = livePreviewUrl({ collectionSlug: 'pages', data: { slug: 'contact' } });
  assert.ok(previewUrl.startsWith('/api/draft/enable?'));
  assert.ok(previewUrl.includes('path=%2Fpreview%2Fcontact'));
  assert.ok(livePreviewUrl({ collectionSlug: 'pages', data: { slug: 'home' } }).includes('path=%2Fpreview'));
});

test('gallery keeps legacy page slugs and URLs working', () => {
  assert.equal(canonicalPageSlug('our-work'), 'gallery');
  assert.equal(canonicalPagePath('our-work'), '/gallery');
  assert.equal(projectPath('custom-piece'), '/gallery/custom-piece');
  assert.equal(canonicalPublicHref('/our-work'), '/gallery');
  assert.equal(canonicalPublicHref('/our-work/custom-piece?from=old#piece'), '/gallery/custom-piece?from=old#piece');
  assert.equal(canonicalPublicHref('/contact'), '/contact');
});

test('sitemap entries contain no blog, pricing or legacy gallery routes', () => {
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';
  const entries = getAllSitemapEntries();
  assert.ok(entries.length > 0);
  assert.ok(entries.some((entry) => entry.url.endsWith('/gallery')));
  for (const entry of entries) {
    assert.equal(entry.url.includes('/blog'), false);
    assert.equal(entry.url.includes('/pricing'), false);
    assert.equal(entry.url.includes('/our-work'), false);
  }
});
