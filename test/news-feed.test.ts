import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNewsSitemap, buildRssFeed, getPostPublishedDate } from '@your-web-page/yourweb-core/lib/seo/news-feed';
import type { PostEntry } from '@your-web-page/yourweb-core/lib/cms/types';

const entry: PostEntry = {
  id: 'post-xml-news',
  slug: 'xml-news',
  title: 'News & updates',
  author: { name: 'Alex Writer' },
  image: { url: '/media/article.jpg', alt: 'Article <image>' },
  excerpt: 'A practical guide',
  category: 'Guide',
  tags: ['News', 'Web'],
  publishDate: 'Nov 22, 2026',
  isoDate: '2026-11-22',
  readTime: 4,
  updatedAt: '2026-11-23T12:30:00.000Z',
};

test('RSS generator emits article metadata, images, and escaped XML', () => {
  const xml = buildRssFeed([entry], 'https://example.com', 'Example & Co', 'Reading & ideas', '/posts', 'Posts');

  assert.match(xml, /<title><!\[CDATA\[News & updates\]\]><\/title>/);
  assert.match(xml, /<author>Alex Writer<\/author>/);
  assert.match(xml, /<dc:creator[^>]*>Alex Writer<\/dc:creator>/);
  assert.match(xml, /<dc:publisher[^>]*>Example &amp; Co<\/dc:publisher>/);
  assert.match(xml, /<pubDate>Sun, 22 Nov 2026 13:00:00 GMT<\/pubDate>/);
  assert.match(xml, /<dcterms:modified[^>]*>2026-11-23T12:30:00\.000Z<\/dcterms:modified>/);
  assert.match(xml, /<media:content[^>]*url="https:\/\/example\.com\/media\/article\.jpg"[^>]*medium="image"/);
  assert.match(xml, /application\/rss\+xml/);
});

test('RSS feed uses the configured Posts path and label', () => {
  const xml = buildRssFeed(
    [entry],
    'https://example.com',
    'Example & Co',
    'Reading & ideas',
    '/posts',
    'Posts',
  );

  assert.match(xml, /<title>[^<]*Posts[^<]*<\/title>/);
  assert.match(xml, /https:\/\/example\.com\/posts\/xml-news/);
});

test('RSS items fall back to the publication when the article has no author', () => {
  const { author: _author, ...unattributed } = entry;
  const xml = buildRssFeed([unattributed], 'https://example.com', 'Example & Co', 'Reading & ideas', '/posts', 'Posts');

  assert.match(xml, /<author>Example &amp; Co<\/author>/);
  assert.match(xml, /<dc:creator[^>]*>Example &amp; Co<\/dc:creator>/);
});

test('news sitemap generation includes news and image extensions, with a plain fallback when no article is recent', async () => {
  const xml = await buildNewsSitemap([entry], 'https://example.com', 'Example & Co', Date.parse('2026-11-23T12:00:00Z'), '/posts');

  assert.match(xml, /xmlns:news="http:\/\/www\.google\.com\/schemas\/sitemap-news\/0\.9"/);
  assert.match(xml, /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/);
  assert.match(xml, /<image:loc>https:\/\/example\.com\/media\/article\.jpg<\/image:loc>/);
  assert.match(xml, /<image:caption>Article &lt;image&gt;<\/image:caption>/);
  assert.match(xml, /<news:name>Example &amp; Co<\/news:name>/);
  assert.match(xml, /<news:title>News &amp; updates<\/news:title>/);
  assert.match(xml, /<news:publication_date>2026-11-22T13:00:00\.000Z<\/news:publication_date>/);

  const staleXml = await buildNewsSitemap(
    [entry],
    'https://example.com',
    'Example & Co',
    Date.parse('2026-11-25T13:00:01Z'),
    '/posts',
  );
  assert.match(staleXml, /<url>/);
  assert.match(staleXml, /xml-news/);
  assert.doesNotMatch(staleXml, /<news:news>/);

  const emptyXml = await buildNewsSitemap([], 'https://example.com', 'Example & Co', Date.parse('2026-11-23T12:00:00Z'), '/posts');
  assert.match(emptyXml, /<url>/);
  assert.match(emptyXml, /https:\/\/example\.com\/posts/);
  assert.doesNotMatch(emptyXml, /<news:news>/);

  const configuredXml = await buildNewsSitemap(
    [entry],
    'https://example.com',
    'Example & Co',
    Date.parse('2026-11-23T12:00:00Z'),
    '/posts',
  );
  assert.match(configuredXml, /https:\/\/example\.com\/posts\/xml-news/);
});

test('feed date conversion rejects invalid publication dates', () => {
  assert.equal(getPostPublishedDate('not-a-date'), undefined);
});
