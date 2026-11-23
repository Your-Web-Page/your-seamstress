/** Compact mark for the collapsed admin nav; follows the admin theme. */
export function BrandIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      width="26"
      height="26"
      role="img"
      aria-label="Your Web Page"
      style={{ display: 'block', color: 'var(--theme-success-500, #f97316)' }}
    >
      <rect x="4" y="4" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="5" />
      <text
        x="32"
        y="33"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="26"
        fontWeight="900"
        letterSpacing="-2"
        fill="currentColor"
      >
        YP
      </text>
    </svg>
  );
}
