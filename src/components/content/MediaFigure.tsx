/** Responsive image figure wrapper for Payload media objects and flat asset URLs. */

import Image from 'next/image';
import type { CSSProperties } from 'react';
import { resolveImageUrl, resolveMediaForDisplay, type PayloadMediaObject } from '@your-web-page/yourweb-core/lib/media/media';

/** Flat media shape returned by the CMS mappers. */
interface FlatMediaAsset {
  url: string;
  alt?: string;
  width?: number | null;
  height?: number | null;
  focalX?: number | null;
  focalY?: number | null;
}

/** MediaSource type. */
type MediaSource = PayloadMediaObject | FlatMediaAsset | null | undefined;

/** isFlatAsset. */
function isFlatAsset(m: MediaSource): m is FlatMediaAsset {
  return !!m && !('sizes' in m) && 'url' in m && typeof (m as FlatMediaAsset).url === 'string';
}

/** Focal point as an `object-position` value, so crops keep the chosen part. */
function focalStyle(image: MediaSource): CSSProperties | undefined {
  if (!image) return undefined;
  const x = typeof image.focalX === 'number' ? image.focalX : null;
  const y = typeof image.focalY === 'number' ? image.focalY : null;
  if (x === null && y === null) return undefined;
  return { objectPosition: `${x ?? 50}% ${y ?? 50}%` };
}

/** MediaFigureProps interface. */
interface MediaFigureProps {
  image?: MediaSource;
  alt: string;
  /**
   * 'wide'     → wide banner          → picks `large` (1400w)
   * 'card'     → grid cards           → picks `medium` (900w)
   * 'thumb'    → thumbnails           → picks `thumbnail` (300w)
   * 'portrait' → editorial portrait   → picks `medium` (900w)
   * 'full'     → whole photo, no crop → picks `large` (1400w)
   */
  aspect?: 'card' | 'wide' | 'thumb' | 'portrait' | 'full';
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

type Aspect = NonNullable<MediaFigureProps['aspect']>;

const DEFAULT_SIZES: Record<Aspect, string> = {
  wide:  '(min-width: 1360px) 1280px, calc(100vw - 2rem)',
  card:  '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  thumb: '(min-width: 640px) 160px, 100px',
  portrait: '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  full:  '(min-width: 1360px) 1280px, calc(100vw - 2rem)',
};

const ASPECT_CLASS: Record<Exclude<Aspect, 'full'>, string> = {
  wide:  'aspect-[21/9]',
  card:  'aspect-[16/9]',
  thumb: 'aspect-square',
  portrait: 'aspect-[4/5]',
};

/** Resolve the display source and intrinsic size for either media shape. */
function resolveSource(image: MediaSource, aspect: Aspect) {
  if (isFlatAsset(image)) {
    return {
      src: resolveImageUrl(
        image as PayloadMediaObject,
        aspect === 'thumb' ? 'thumbnail' : aspect === 'full' ? 'large' : 'medium',
      ),
      width: image.width ?? undefined,
      height: image.height ?? undefined,
      alt: image.alt ?? '',
    };
  }

  return resolveMediaForDisplay(
    image,
    aspect === 'thumb' ? 'thumb' : aspect === 'portrait' || aspect === 'card' ? 'card' : 'wide',
  );
}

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

  const { src, width, height, alt: resolvedAlt } = resolveSource(image, aspect);
  if (!src) return null;

  const focus = focalStyle(image);

  // 'full' keeps the photo's own ratio, so nothing is cropped away: the frame
  // grows to the image height instead of forcing a wide banner crop.
  if (aspect === 'full') {
    const ratio = width && height ? `${width} / ${height}` : null;

    return (
      <figure
        className={`relative m-0 w-full overflow-hidden rounded-xl bg-muted ${
          ratio ? '' : ASPECT_CLASS.wide
        } ${className}`.trim()}
        style={ratio ? { aspectRatio: ratio } : undefined}
      >
        <Image
          src={src}
          alt={resolvedAlt || alt}
          fill
          sizes={sizes ?? DEFAULT_SIZES.full}
          className={`object-contain ${imageClassName}`.trim()}
          style={focus}
          priority={priority}
        />
      </figure>
    );
  }

  return (
    <figure
      className={`relative m-0 w-full overflow-hidden rounded-xl bg-muted ${ASPECT_CLASS[aspect]} ${className}`.trim()}
    >
      <Image
        src={src}
        alt={resolvedAlt || alt}
        fill
        sizes={sizes ?? DEFAULT_SIZES[aspect]}
        className={`object-cover ${imageClassName}`.trim()}
        style={focus}
        priority={priority}
      />
    </figure>
  );
}
