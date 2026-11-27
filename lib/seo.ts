import type { Metadata } from 'next';
import { getServerSideURL } from './get-url';

/** 1200×630 branded card used when a page or article has no artwork of its own. */
export const DEFAULT_OG_IMAGE_PATH = '/og-default.jpg';

export interface SeoImage {
  url?: string | null;
  alt?: string | null;
  sizes?: Partial<Record<'square' | 'large' | 'og', { url?: string | null; width?: number | null; height?: number | null }>>;
}

/**
 * "Page | Company" for generated metadata. Leaves the title alone when the
 * company name is missing or already part of it, so nothing is duplicated.
 */
export function buildSeoTitle(title: string, brand?: null | string): string {
  const clean = title.trim();
  if (!clean) return '';
  const company = brand?.trim();
  if (!company || clean.includes(company)) return clean;
  return `${clean} | ${company}`;
}

export function getBaseUrl(): string {
  const url = getServerSideURL();
  if (!url) throw new Error('NEXT_PUBLIC_SERVER_URL is required');
  return url;
}

export function buildCanonicalUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${getBaseUrl()}${clean === '/' ? '' : clean}`;
}

/**
 * Resolve the best OG-sized URL from a Payload Media object.
 * Prefers the `og` image size (1200×630), falls back to the original URL.
 */
export function resolveOgImageUrl(mediaObj: SeoImage | null | undefined): string | undefined {
  if (!mediaObj) return undefined;
  const base = getBaseUrl();
  const ogUrl = mediaObj.sizes?.og?.url;
  if (ogUrl) return ogUrl.startsWith('http') ? ogUrl : `${base}${ogUrl}`;
  if (mediaObj.url) return mediaObj.url.startsWith('http') ? mediaObj.url : `${base}${mediaObj.url}`;
  return undefined;
}

export function resolveStructuredImageUrls(mediaObj: SeoImage | null | undefined): string[] {
  if (!mediaObj) return [];
  const base = getBaseUrl();
  const candidates = [
    mediaObj.sizes?.square?.url,
    mediaObj.sizes?.large?.url,
    mediaObj.sizes?.og?.url,
    mediaObj.url,
  ];
  const urls = new Set<string>();

  for (const candidate of candidates) {
    if (!candidate) continue;
    urls.add(candidate.startsWith('http') ? candidate : `${base}${candidate.startsWith('/') ? '' : '/'}${candidate}`);
  }

  return [...urls];
}

export function buildPageMetadata({
  title,
  brand,
  description,
  path,
  image,
  fallbackImage,
  type = 'website',
  keywords,
  authors,
  publishedTime,
  modifiedTime,
  section,
  rss = false,
}: {
  title: string;
  /** Company name shown after the page title in generated social metadata. */
  brand?: null | string;
  description: string;
  path: string;
  image?: SeoImage | null;
  fallbackImage?: SeoImage | null;
  type?: 'website' | 'article';
  keywords?: string[];
  authors?: string[];
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  rss?: boolean;
}): Metadata {
  const url = buildCanonicalUrl(path);
  const selectedImage = image ?? fallbackImage;
  const ogImage = resolveOgImageUrl(selectedImage) ?? buildCanonicalUrl(DEFAULT_OG_IMAGE_PATH);
  const isArticle = type === 'article';
  const cleanKeywords = keywords?.map((keyword) => keyword.trim()).filter(Boolean);
  const siteName = brand?.trim() || process.env.NEXT_PUBLIC_SITE_NAME || '';
  const socialTitle = buildSeoTitle(title, siteName);

  return {
    // Page titles are already written to the final 50–60 character length,
    // including the brand. The absolute form keeps the root layout's
    // "%s | Brand" template from appending the company a second time.
    title: { absolute: socialTitle },
    description,
    ...(cleanKeywords?.length ? { keywords: cleanKeywords } : {}),
    ...(authors?.length ? { authors: authors.map((name) => ({ name })) } : {}),
    alternates: {
      canonical: url,
      ...(rss ? { types: { 'application/rss+xml': buildCanonicalUrl('/feed.xml') } } : {}),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: socialTitle,
      description,
      url,
      locale: 'en_CA',
      type,
      siteName: siteName || title,
      ...(ogImage
        ? {
            images: [{
              url: ogImage,
              width: selectedImage?.sizes?.og?.width ?? 1200,
              height: selectedImage?.sizes?.og?.height ?? 630,
              ...(selectedImage?.alt ? { alt: selectedImage.alt } : {}),
            }],
          }
        : {}),
      ...(isArticle
        ? {
            ...(publishedTime ? { publishedTime } : {}),
            ...(modifiedTime ? { modifiedTime } : {}),
            ...(authors?.length ? { authors } : {}),
            ...(section ? { section } : {}),
            ...(cleanKeywords?.length ? { tags: cleanKeywords } : {}),
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export const STATIC_ROUTES = [
  '/',
  '/services',
  '/our-work',
  '/threads',
  '/process',
  '/about',
  '/where-we-work',
  '/testimonials',
  '/faq',
  '/contact',
  '/privacy',
  '/terms',
  '/accessibility',
  '/sitemap',
] as const;

export interface SitemapItem {
  url: string;
  lastModified: string;
  changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: number;
}

/**
 * Static routes only. The live sitemap adds every CMS page and detail route
 * on top of these entries.
 */
export function getAllSitemapEntries(): SitemapItem[] {
  const now = new Date().toISOString();
  return STATIC_ROUTES.map((route) => ({
    url: `${getBaseUrl()}${route === '/' ? '' : route}`,
    lastModified: now,
    changeFrequency: route === '/' ? 'daily' : 'monthly',
    priority: route === '/' ? 1 : 0.8,
  }));
}

export function absoluteUrl(path: string): string {
  return buildCanonicalUrl(path);
}
