/** Responsive image figure wrapper for Payload media objects and flat asset URLs. */

import Image from 'next/image';
import { resolveImageUrl, resolveMediaForDisplay, type PayloadMediaObject } from '@/lib/media/media';

/** Flat media shape returned by the CMS mappers. */
interface FlatMediaAsset {
  url: string;
  alt?: string;
}

/** MediaSource type. */
type MediaSource = PayloadMediaObject | FlatMediaAsset | null | undefined;

/** isFlatAsset. */
function isFlatAsset(m: MediaSource): m is FlatMediaAsset {
  return !!m && !('sizes' in m) && 'url' in m && typeof (m as FlatMediaAsset).url === 'string';
}

/** MediaFigureProps interface. */
interface MediaFigureProps {
  image?: MediaSource;
  alt: string;
  /**
   * 'wide'  → hero / detail images   → picks `large` (1400w)
   * 'card'  → grid cards             → picks `medium` (900w)
   * 'thumb' → thumbnails             → picks `thumbnail` (300w)
   */
  aspect?: 'card' | 'wide' | 'thumb' | 'portrait';
  className?: string;
  /** Extra classes applied to the <img> itself. */
  imageClassName?: string;
  /**
   * Next/Image sizes hint.
   * Defaults are set per aspect for sensible defaults.
   */
  sizes?: string;
  priority?: boolean;
}

const DEFAULT_SIZES: Record<NonNullable<MediaFigureProps['aspect']>, string> = {
  wide:  '(min-width: 1360px) 1280px, calc(100vw - 2rem)',
  card:  '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  thumb: '(min-width: 640px) 160px, 100px',
  portrait: '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
};

const ASPECT_CLASS: Record<NonNullable<MediaFigureProps['aspect']>, string> = {
  wide:  'aspect-[21/9]',
  card:  'aspect-[16/9]',
  thumb: 'aspect-square',
  portrait: 'aspect-[4/5]',
};

/** Responsive image wrapper that resolves Payload media sizes and falls back to flat asset URLs. */
export function MediaFigure({
  image,
  alt,
  aspect = 'card',
  className = '',
  imageClassName = '',
  sizes,
  priority = false,
}: MediaFigureProps) {
  if (!image) return null;

  const imageClass = `object-cover ${imageClassName}`.trim();

  // Flat asset from the CMS mappers.
  if (isFlatAsset(image)) {
    const src = resolveImageUrl(image, 'medium');
    if (!src) return null;
    return (
      <figure
        className={`relative m-0 w-full overflow-hidden rounded-xl bg-muted ${ASPECT_CLASS[aspect]} ${className}`.trim()}
      >
        <Image
          src={src}
          alt={image.alt || alt}
          fill
          sizes={sizes ?? DEFAULT_SIZES[aspect]}
          className={imageClass}
          priority={priority}
        />
      </figure>
    );
  }

  // Full Payload media object - resolve the right size
  const { src, width, height, alt: mediaAlt } = resolveMediaForDisplay(
    image,
    aspect === 'thumb' ? 'thumb' : aspect === 'portrait' ? 'card' : aspect,
  );
  if (!src) return null;

  return (
    <figure
      className={`relative m-0 w-full overflow-hidden rounded-xl bg-muted ${ASPECT_CLASS[aspect]} ${className}`.trim()}
    >
      <Image
        src={src}
        alt={mediaAlt || alt}
        fill
        sizes={sizes ?? DEFAULT_SIZES[aspect]}
        className={imageClass}
        priority={priority}
        {...(!width && !height ? {} : { width: undefined, height: undefined })}
      />
    </figure>
  );
}
