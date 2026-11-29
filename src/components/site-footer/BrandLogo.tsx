/**
 * Theme-aware brand wordmark component rendering light or dark logo variants.
 */
/** Props for the `BrandLogo` component. */
interface BrandLogoProps {
  className?: string;
  /** Fetch the wordmark at high priority. Use only for the header instance. */
  priority?: boolean;
}

// The wordmark is at most 134px wide at the largest header size. These
// sources cover 1x-3x displays without shipping the 1467px original.
const LOGO_SIZES = '(min-width: 640px) 134px, 109px';

/**
 * Theme-aware wordmark from the supplied logo sets: set 2 (magenta) on light
 * backgrounds and set 1 (pale pink) on dark ones. Both files are the
 * transparent versions, cropped to the artwork, so no plate or box is drawn
 * behind them. The link wrapping the logo supplies the accessible name.
 *
 * The wordmark always loads eagerly: it sits in the header and in the mobile
 * drawer, and native lazy loading left the drawer showing a placeholder until
 * the image arrived (the browser's "images loaded lazily" intervention).
 */
export function BrandLogo({ className = '', priority = false }: BrandLogoProps) {
  return (
    <>
      <picture className="contents">
        <source
          type="image/avif"
          srcSet="/brand/your-seamstress-on-light-320.avif 320w, /brand/your-seamstress-on-light-360.avif 360w, /brand/your-seamstress-on-light-480.avif 480w"
          sizes={LOGO_SIZES}
        />
        <source
          type="image/webp"
          srcSet="/brand/your-seamstress-on-light-320.webp 320w, /brand/your-seamstress-on-light-360.webp 360w, /brand/your-seamstress-on-light-480.webp 480w"
          sizes={LOGO_SIZES}
        />
        <img
          src="/brand/your-seamstress-on-light.png"
          alt=""
          aria-hidden="true"
          width={480}
          height={158}
          loading="eager"
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className={`w-auto dark:hidden ${className}`.trim()}
        />
      </picture>
      <picture className="contents">
        <source
          type="image/avif"
          srcSet="/brand/your-seamstress-on-dark-320.avif 320w, /brand/your-seamstress-on-dark-360.avif 360w, /brand/your-seamstress-on-dark-480.avif 480w"
          sizes={LOGO_SIZES}
        />
        <source
          type="image/webp"
          srcSet="/brand/your-seamstress-on-dark-320.webp 320w, /brand/your-seamstress-on-dark-360.webp 360w, /brand/your-seamstress-on-dark-480.webp 480w"
          sizes={LOGO_SIZES}
        />
        <img
          src="/brand/your-seamstress-on-dark.png"
          alt=""
          aria-hidden="true"
          width={480}
          height={158}
          loading="eager"
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className={`hidden w-auto dark:block ${className}`.trim()}
        />
      </picture>
    </>
  );
}
