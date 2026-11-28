import type { Newsletter, Setting } from '@/payload-types';

export type SocialImage = {
  alt?: string | null;
  filesize?: number | null;
  height?: number | null;
  mimeType?: string | null;
  url: string;
  width?: number | null;
};

/** Kept as an alias for the Thread email, which uses the same image rules. */
export type ThreadImage = SocialImage;

function absoluteUrl(raw: string, base: string): string {
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${base.replace(/\/+$/, '')}/${raw.replace(/^\/+/, '')}`;
}

function mediaImage(value: unknown): SocialImage | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const media = value as Record<string, unknown>;
  const url = typeof media.url === 'string' ? media.url : '';
  if (!url) return null;

  return {
    alt: typeof media.alt === 'string' ? media.alt : null,
    filesize: typeof media.filesize === 'number' ? media.filesize : null,
    height: typeof media.height === 'number' ? media.height : null,
    mimeType: typeof media.mimeType === 'string' ? media.mimeType : null,
    url,
    width: typeof media.width === 'number' ? media.width : null,
  };
}

/**
 * The image used for emails and social posts. It is intentionally not
 * configurable per entry: use the entry image first, then its SEO image, then
 * the Settings image, and finally the site-wide OG image.
 */
export function resolveEntryImage({
  accept,
  base,
  image,
  metaImage,
  settings,
}: {
  accept?: (image: SocialImage) => boolean;
  base: string;
  image: unknown;
  metaImage: unknown;
  settings: Setting;
}): SocialImage {
  const candidates = [
    mediaImage(image),
    mediaImage(metaImage),
    mediaImage(settings.meta?.image),
  ]
    .filter((candidate): candidate is SocialImage => Boolean(candidate?.url))
    .map((candidate) => ({ ...candidate, url: absoluteUrl(candidate.url, base) }));
  const selected = accept
    ? candidates.find((candidate) => accept(candidate))
    : candidates[0];

  if (selected) return selected;

  return {
    alt: null,
    filesize: null,
    height: 630,
    mimeType: 'image/jpeg',
    url: absoluteUrl('/og-default.jpg', base),
    width: 1200,
  };
}

/** Thread email and Thread social posts use the same numbered fallback. */
export function resolveThreadImage({
  accept,
  base,
  newsletter,
  settings,
}: {
  accept?: (image: SocialImage) => boolean;
  base: string;
  newsletter: Newsletter;
  settings: Setting;
}): SocialImage {
  return resolveEntryImage({
    accept,
    base,
    image: newsletter.image,
    metaImage: newsletter.meta?.image,
    settings,
  });
}
