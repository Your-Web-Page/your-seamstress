/**
 * Theme-aware brand wordmark component rendering light or dark logo variants.
 */
/* eslint-disable @next/next/no-img-element */
/** Props for the `BrandLogo` component. */
interface BrandLogoProps {
  className?: string;
}

/**
 * Theme-aware wordmark from the supplied logo sets: set 2 (magenta) on light
 * backgrounds and set 1 (pale pink) on dark ones. Both files are the
 * transparent versions, cropped to the artwork, so no plate or box is drawn
 * behind them. The link wrapping the logo supplies the accessible name.
 */
export function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <>
      <img
        src="/brand/your-seamstress-on-light.png"
        alt=""
        aria-hidden="true"
        width={1467}
        height={483}
        loading="eager"
        decoding="async"
        className={`w-auto dark:hidden ${className}`.trim()}
      />
      <img
        src="/brand/your-seamstress-on-dark.png"
        alt=""
        aria-hidden="true"
        width={1467}
        height={483}
        loading="eager"
        decoding="async"
        className={`hidden w-auto dark:block ${className}`.trim()}
      />
    </>
  );
}
