import test from 'node:test';
import assert from 'node:assert/strict';
import { livePreviewUrl } from '@your-web-page/yourweb-core/lib/preview/live-preview';
import { contentRoutes } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { canonicalPagePath, canonicalPageSlug } from '@your-web-page/yourweb-core/lib/routing/links';
import { buildCanonicalUrl, buildPageMetadata, buildSeoTitle, getBaseUrl } from '@your-web-page/yourweb-core/lib/seo/seo';
import { getServerSideURL } from '@your-web-page/yourweb-core/lib/http/get-url';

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

test('livePreviewUrl stays on the current origin', async () => {
  const previewUrl = await livePreviewUrl({ collectionSlug: 'pages', data: { slug: 'contact' } });
  assert.ok(previewUrl.startsWith('/api/core/draft/enable?'));
  assert.ok(previewUrl.includes('path=%2Fpreview%2Fcontact'));
  assert.ok((await livePreviewUrl({ collectionSlug: 'pages', data: { slug: 'home' } })).includes('path=%2Fpreview'));
});

test('livePreviewUrl uses the section slugs configured in Settings', async () => {
  const routes = contentRoutes({
    contentRoutes: {
      projects: { label: 'Projects', slug: 'projects' },
      posts: { label: 'Posts', slug: 'posts' },
      services: { label: 'Services', slug: 'services' },
      testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
      faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
    },
  });
  const previewPath = (url: string) => new URL(url, 'https://example.com').searchParams.get('path');

  assert.equal(
    previewPath(await livePreviewUrl({ collectionSlug: 'projects', data: { slug: 'dress' }, routes })),
    '/preview/projects/dress',
  );
  assert.equal(
    previewPath(await livePreviewUrl({ collectionSlug: 'posts', data: { slug: 'spring' }, routes })),
    '/preview/posts/spring',
  );
  assert.equal(
    previewPath(await livePreviewUrl({ collectionSlug: 'services', data: { slug: 'tailoring' }, routes })),
    '/preview/services/tailoring',
  );
  assert.equal(
    previewPath(await livePreviewUrl({ collectionSlug: 'pages', data: { slug: 'projects' }, routes })),
    '/preview/projects',
  );
  assert.equal(
    previewPath(await livePreviewUrl({ collectionSlug: 'pages', data: { slug: 'posts' }, routes })),
    '/preview/posts',
  );
});

test('canonical page helpers trim slugs', () => {
  assert.equal(canonicalPageSlug(' /projects/ '), 'projects');
  assert.equal(canonicalPagePath('projects'), '/projects');
  assert.equal(canonicalPagePath('home'), '/');
});
