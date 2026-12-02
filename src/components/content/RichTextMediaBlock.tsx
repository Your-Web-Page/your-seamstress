/** Embedded Lexical media (image or video) with a caption and optional width. */
import { MediaFigure } from '@/components/content/MediaFigure';

/** BlockSize type. */
type BlockSize = 'full' | 'wide' | 'medium';

/** RichTextMediaBlockProps interface. */
interface RichTextMediaBlockProps {
  image: unknown;
  caption?: string | null;
  size?: BlockSize | string | null;
}

/**
 * Renders an embedded Lexical media block with configurable width and optional
 * caption. Embedded photos keep their own ratio, so a body never crops them;
 * an embedded video gets the labelled player on every surface (pages, FAQs and
 * posts) instead of falling back to Payload's download link.
 */
export function RichTextMediaBlock({ image, caption, size }: RichTextMediaBlockProps) {
  const wrapClass =
    size === 'medium'
      ? 'my-6 max-w-[520px]'
      : 'my-6';

  return (
    <MediaFigure
      image={image as any}
      alt={caption ?? ''}
      aspect="full"
      caption={caption}
      className={wrapClass}
      sizes={
        size === 'full'
          ? '(min-width: 1360px) 1280px, calc(100vw - 2rem)'
          : size === 'medium'
            ? '(min-width: 640px) 520px, calc(100vw - 2rem)'
            : '(min-width: 1360px) 900px, calc(100vw - 2rem)'
      }
    />
  );
}
