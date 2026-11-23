/**
 * Admin wordmark. Matches the site header: a bordered box with the business
 * name in bold uppercase, so the CMS carries the brand instead of "Payload".
 * Inline SVG keeps the border and lettering intact against Payload's resets and
 * follows the admin theme through `currentColor`.
 */
export function BrandLogo() {
  return (
    <svg
      viewBox="0 0 196 40"
      width="196"
      height="40"
      role="img"
      aria-label="Your Web Page"
      style={{ display: 'block', color: 'var(--theme-text)' }}
    >
      <rect x="0.75" y="0.75" width="194.5" height="38.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <text
        x="98"
        y="20"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="15"
        fontWeight="800"
        letterSpacing="1.1"
        fill="currentColor"
      >
        YOUR WEB PAGE
      </text>
    </svg>
  );
}
