import { Readable } from 'node:stream';
import { Feed } from 'feed';
import { ErrorLevel, SitemapStream, streamToPromise } from 'sitemap';
import type { NewsletterEntry } from './cms/types';

const DC_NAMESPACE = 'http://purl.org/dc/elements/1.1/';
const DCTERMS_NAMESPACE = 'http://purl.org/dc/terms/';
const MEDIA_NAMESPACE = 'http://search.yahoo.com/mrss/';

export function getNewsletterPublishedDate(isoDate: string): Date | undefined {
  const date = new Date(`${isoDate}T09:00:00-04:00`);
  return Number.isFinite(date.getTime()) ? date : undefined;
}

function getImageUrl(entry: NewsletterEntry, base: string): string | undefined {
  return entry.image?.url ? new URL(entry.image.url, base).toString() : undefined;
}

export function buildRssFeed(
  entries: NewsletterEntry[],
  base: string,
  brand: string,
  description: string,
): string {
  const updatedDates = entries.flatMap((entry) => {
    const updatedAt = entry.updatedAt ? new Date(entry.updatedAt) : undefined;
    const published = getNewsletterPublishedDate(entry.isoDate);
    const updated = updatedAt && Number.isFinite(updatedAt.getTime()) ? updatedAt : published;
    return updated ? [updated] : [];
  });
  const updated = updatedDates.sort((a, b) => b.getTime() - a.getTime())[0] ?? new Date();
  const feedUrl = `${base}/feed.xml`;
  const feed = new Feed({
    title: `${brand} newsletters`,
    id: `${base}/newsletters`,
    link: `${base}/newsletters`,
    feed: feedUrl,
    description,
    language: 'en-ca',
    updated,
    author: { name: brand, link: base },
  });

  for (const entry of entries) {
    const published = getNewsletterPublishedDate(entry.isoDate);
    if (!published) continue;

    const articleUrl = `${base}/newsletters/${entry.slug}`;
    const updatedAt = entry.updatedAt ? new Date(entry.updatedAt) : undefined;
    const modified = updatedAt && Number.isFinite(updatedAt.getTime()) ? updatedAt : published;
    const imageUrl = getImageUrl(entry, base);

    feed.addItem({
      title: entry.title,
      link: articleUrl,
      date: modified,
      published,
      description: entry.excerpt,
      ...(entry.author ? { author: [{ name: entry.author.name }] } : {}),
      category: [entry.category, ...entry.tags].map((name) => ({ name })),
      extensions: [
        ...(entry.author
          ? [{
              name: 'dc:creator',
              objects: { _attributes: { 'xmlns:dc': DC_NAMESPACE }, _text: entry.author.name },
            }]
          : []),
        {
          name: 'dc:publisher',
          objects: { _attributes: { 'xmlns:dc': DC_NAMESPACE }, _text: brand },
        },
        {
          name: 'dcterms:modified',
          objects: { _attributes: { 'xmlns:dcterms': DCTERMS_NAMESPACE }, _text: modified.toISOString() },
        },
        ...(imageUrl
          ? [{
              name: 'media:content',
              objects: {
                _attributes: { 'xmlns:media': MEDIA_NAMESPACE, url: imageUrl, medium: 'image' },
              },
            }]
          : []),
      ],
    });
  }

  return feed.rss2();
}

export async function buildNewsSitemap(
  entries: NewsletterEntry[],
  base: string,
  publicationName: string,
  now = Date.now(),
): Promise<string> {
  const cutoff = now - 48 * 60 * 60 * 1000;
  const items = entries.flatMap((entry) => {
    const published = getNewsletterPublishedDate(entry.isoDate);
    if (!published || published.getTime() < cutoff) return [];

    return [{
      published,
      sitemapItem: {
        url: `/newsletters/${entry.slug}`,
        news: {
          publication: { name: publicationName, language: 'en' },
          publication_date: published.toISOString(),
          title: entry.title,
          keywords: entry.tags.join(', '),
        },
        ...(entry.image?.url
          ? { img: [{ url: new URL(entry.image.url, base).toString(), caption: entry.image.alt || undefined }] }
          : {}),
      },
    }];
  });

  if (!items.length) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"></urlset>`;
  }

  const sitemapItems = items
    .sort((a, b) => b.published.getTime() - a.published.getTime())
    .map(({ sitemapItem }) => sitemapItem);
  const sitemap = new SitemapStream({
    hostname: base,
    level: ErrorLevel.THROW,
    xmlns: { news: true, image: true, xhtml: false, video: false },
  });
  const xml = await streamToPromise(Readable.from(sitemapItems).pipe(sitemap));
  return xml.toString();
}
