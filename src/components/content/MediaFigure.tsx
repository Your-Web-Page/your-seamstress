/** Responsive image/video figure wrapper for Payload media objects and flattened CMS assets. */

import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { MediaAsset } from '@your-web-page/yourweb-core/lib/cms';
import {
  resolveMediaForDisplay,
  type MediaKind,
  type PayloadMediaObject,
} from '@your-web-page/yourweb-core/lib/media/media';

/**
 * A raw Payload media document and the flattened CMS mapper shape carry the
 * same fields the display helper reads, so either can be passed through it.
 */
type MediaSource = PayloadMediaObject | MediaAsset | null | undefined;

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
  /** Extra classes applied to the <img> or <video> itself. */
  imageClassName?: string;
  /**
   * Next/Image sizes hint.
   * Defaults are set per aspect for sensible defaults.
   */
  sizes?: string;
  priority?: boolean;
  /**
   * 'full' only: draw the photo at the full width of its column (scaled up),
   * still at its own ratio. Use it when the photo must fill a card edge to edge.
   */
  fitWidth?: boolean;
  /** Rendered under the media inside the same figure. */
  caption?: string | null;
  /**
   * Thumbnail inside a card link: a video previews silently, without controls,
   * so it cannot swallow the card's navigation or nest a control in the link.
   * Detail pages keep the full player.
   */
  preview?: boolean;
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

/** Resolve the display source, intrinsic size and kind for a media source. */
function resolveSource(image: MediaSource, aspect: Aspect): {
  src: string | null;
  width?: number;
  height?: number;
  alt: string;
  kind: MediaKind;
} {
  return resolveMediaForDisplay(
    image as PayloadMediaObject,
    aspect === 'thumb' ? 'thumb' : aspect === 'portrait' || aspect === 'card' ? 'card' : 'wide',
  );
}

/** Responsive figure that renders images through Next/Image and video natively. */
export function MediaFigure({
  image,
  alt,
  aspect = 'card',
  className = '',
  imageClassName = '',
  sizes,
  priority = false,
  fitWidth = false,
  caption,
  preview = false,
}: MediaFigureProps) {
  if (!image) return null;

  const { src, width, height, alt: resolvedAlt, kind } = resolveSource(image, aspect);
  if (!src || kind === 'file') return null;

  // Focal point and generated sizes only exist for images.
  const focus = kind === 'image' ? focalStyle(image) : undefined;
  const full = aspect === 'full';

  // 'full' keeps the photo's own ratio, so nothing is cropped away. It is also
  // drawn at the photo's own size instead of being stretched to the column: a
  // portrait shot at full width ran for thousands of pixels down a page, which
  // made gallery and detail photos look wildly out of proportion. Portrait
  // photos get a narrow lookbook card, landscape ones a broad band, and both sit
  // centred in the section.
  // A video in a full-ratio frame is fitted inside the frame, never cropped,
  // just like a photo.
  if (fitWidth && full) {
    const objectClass = 'object-contain';
    return (
      <figure className={`m-0 w-full ${className}`.trim()}>
        <div className="relative w-full overflow-hidden rounded-xl bg-muted aspect-[4/5]">
          {kind === 'video' ? (
            <video
              aria-label={resolvedAlt || alt || undefined}
              className={`absolute inset-0 h-full w-full ${objectClass} ${imageClassName}${preview ? ' pointer-events-none' : ''}`.trim()}
              controls={!preview}
              loop={preview}
              muted={preview}
              playsInline
              preload="metadata"
              src={src}
            />
          ) : (
            <Image
              src={src}
              alt={resolvedAlt || alt}
              fill
              sizes={sizes ?? DEFAULT_SIZES[aspect]}
              className={`${objectClass} ${imageClassName}`.trim()}
              style={focus}
              priority={priority}
            />
          )}
        </div>
        {caption ? (
          <figcaption className="mt-2 text-center font-mono text-label text-muted-foreground">
            {caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  if (full && kind === 'image' && width && height) {
    const portrait = height > width;
    // fitWidth: the photo stretches to the column width at its own ratio, so a
    // card loads it edge to edge.
    return (
      <figure className={`m-0 w-full ${className}`.trim()}>
        <Image
          src={src}
          alt={resolvedAlt || alt}
          width={width}
          height={height}
          sizes={
            sizes ??
            (portrait
              ? '(min-width: 640px) 384px, calc(100vw - 2rem)'
              : '(min-width: 1360px) 832px, calc(100vw - 2rem)')
          }
          className={`mx-auto block h-auto rounded-xl ${
            fitWidth
              ? 'w-full max-w-full object-contain'
              : 'w-auto max-w-full'
          } ${imageClassName}`.trim()}
          style={{
            ...focus,
            ...(fitWidth ? {} : { maxWidth: portrait ? '24rem' : '52rem' }),
          }}
          priority={priority}
        />
        {caption ? (
          <figcaption className="mt-2 text-center font-mono text-label text-muted-foreground">
            {caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  // A video carries no intrinsic size in the CMS, so it gets a neutral 16:9
  // frame — a 21:9 banner would letterbox a portrait clip into a thin strip.
  const ratio = full && width && height ? `${width} / ${height}` : null;
  const frameClass = full
    ? ratio
      ? ''
      : kind === 'video'
        ? ASPECT_CLASS.card
        : ASPECT_CLASS.wide
    : ASPECT_CLASS[aspect];
  const objectClass = full ? 'object-contain' : 'object-cover';

  return (
    <figure className={`m-0 w-full ${className}`.trim()}>
      <div
        className={`relative overflow-hidden rounded-xl bg-muted ${frameClass}`.trim()}
        style={ratio ? { aspectRatio: ratio } : undefined}
      >
        {kind === 'video' ? (
          <video
            aria-hidden={preview ? true : undefined}
            aria-label={preview ? undefined : resolvedAlt || alt || undefined}
            className={`absolute inset-0 h-full w-full ${objectClass} ${imageClassName}${preview ? ' pointer-events-none' : ''}`.trim()}
            controls={!preview}
            loop={preview}
            muted={preview}
            playsInline
            preload="metadata"
            src={src}
            tabIndex={preview ? -1 : undefined}
          />
        ) : (
          <Image
            src={src}
            alt={resolvedAlt || alt}
            fill
            sizes={sizes ?? DEFAULT_SIZES[aspect]}
            className={`${objectClass} ${imageClassName}`.trim()}
            style={focus}
            priority={priority}
          />
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2 text-center font-mono text-label text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
