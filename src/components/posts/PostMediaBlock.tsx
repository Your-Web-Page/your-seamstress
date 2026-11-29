/** Module for post media block (components/posts/PostMediaBlock.tsx). */
import { MediaFigure } from '@/components/content/MediaFigure';

/** BlockSize type. */
type BlockSize = 'full' | 'wide' | 'medium';

/** PostMediaBlockProps interface. */
interface PostMediaBlockProps {
  image: unknown;
  caption?: string | null;
  size?: BlockSize | string | null;
}

/**
 * Renders an embedded Lexical media block with configurable width and optional
 * caption. Embedded photos keep their own ratio, so a thread never crops them.
 */
export function PostMediaBlock({ image, caption, size }: PostMediaBlockProps) {
  const wrapClass =
    size === 'medium'
      ? 'my-6 max-w-[520px]'
      : 'my-6';

  return (
    <figure className={wrapClass}>
      <MediaFigure
        image={image as any}
        alt={caption ?? ''}
        aspect="full"
        sizes={
          size === 'full'
            ? '(min-width: 1360px) 1280px, calc(100vw - 2rem)'
            : size === 'medium'
              ? '(min-width: 640px) 520px, calc(100vw - 2rem)'
              : '(min-width: 1360px) 900px, calc(100vw - 2rem)'
        }
      />
      {caption ? (
        <figcaption className="mt-2 text-center font-mono text-label text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
