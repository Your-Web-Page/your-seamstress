import test from 'node:test';
import assert from 'node:assert/strict';
import { toNewsletter } from './cms/mappers';
import { organizationNode } from './schema/organization';
import { articleNode } from './schema/page';
import { resolveOgImageUrl, resolveStructuredImageUrls } from './seo';

test('CMS newsletter image mapping preserves SEO image variants', () => {
  const newsletter = toNewsletter({
    slug: 'image-guide',
    title: 'Image guide',
    image: {
      url: '/media/original.jpg',
      alt: 'A website preview',
      sizes: {
        square: { url: '/media/square.jpg', width: 500, height: 500 },
        large: { url: '/media/large.jpg', width: 1400, height: 933 },
        og: { url: '/media/og.jpg', width: 1200, height: 630 },
      },
    },
    excerpt: 'A guide',
    category: 'Guide',
    tags: [],
    publishDate: 'Nov 22, 2026',
    isoDate: '2026-11-22',
    readTime: 3,
  });

  assert.equal(newsletter.image?.sizes?.og?.url, '/media/og.jpg');
  assert.equal(newsletter.image?.sizes?.square?.width, 500);
});

test('structured article images use absolute URLs for all available variants', () => {
  const previousServerUrl = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const image = {
      url: '/media/original.jpg',
      sizes: {
        square: { url: '/media/square.jpg' },
        large: { url: '/media/large.jpg' },
        og: { url: '/media/og.jpg' },
      },
    };

    assert.equal(resolveOgImageUrl(image), 'https://example.com/media/og.jpg');
    assert.deepEqual(resolveStructuredImageUrls(image), [
      'https://example.com/media/square.jpg',
      'https://example.com/media/large.jpg',
      'https://example.com/media/og.jpg',
      'https://example.com/media/original.jpg',
    ]);
  } finally {
    if (previousServerUrl === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previousServerUrl;
  }
});

test('article author and publisher use valid social profiles from Settings', () => {
  const previousServerUrl = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const settings = {
      brand: 'Example Studio',
      social: {
        linkedin: 'https://www.linkedin.com/company/example',
        github: 'https://github.com/example',
        facebook: 'javascript:alert(1)',
        instagram: '',
      },
    };
    const newsletter = toNewsletter({
      slug: 'image-guide',
      title: 'Image guide',
      author: { name: 'Alex Writer' },
      image: null,
      excerpt: 'A guide',
      category: 'Guide',
      tags: [],
      publishDate: 'Nov 22, 2026',
      isoDate: '2026-11-22',
      readTime: 3,
    });
    const article = articleNode({ entry: newsletter, settings, path: '/newsletters/image-guide' });
    const author = article.author as Record<string, unknown>;
    const publisher = article.publisher as Record<string, unknown>;
    const expectedSocialUrls = [
      'https://www.linkedin.com/company/example',
      'https://github.com/example',
    ];

    assert.equal(author['@type'], 'Person');
    assert.equal(author.name, 'Alex Writer');
    assert.equal(author.sameAs, undefined);

    const unattributed = articleNode({
      entry: { ...newsletter, author: undefined },
      settings,
      path: '/newsletters/image-guide',
    });
    const fallbackAuthor = unattributed.author as Record<string, unknown>;
    assert.equal(fallbackAuthor['@type'], 'Organization');
    assert.equal(fallbackAuthor.name, 'Example Studio');
    assert.equal(fallbackAuthor.url, 'https://example.com');
    assert.equal(publisher['@type'], 'Organization');
    assert.equal(publisher.name, 'Example Studio');
    assert.deepEqual(publisher.sameAs, expectedSocialUrls);
    assert.deepEqual(organizationNode(settings).sameAs, expectedSocialUrls);
  } finally {
    if (previousServerUrl === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previousServerUrl;
  }
});
