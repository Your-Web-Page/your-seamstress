interface StitchingTitleProps {
  text: string;
}

/**
 * Draws the wordmark as a stitched outline and reveals the fill behind a
 * travelling needle. Keep the hidden HTML copy so the title reserves exactly
 * the same space before and after the animation.
 */
export function StitchingTitle({ text }: StitchingTitleProps) {
  return (
    <span className="relative inline-block">
      <span aria-hidden="true" className="invisible block whitespace-nowrap">
        {text}
      </span>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        focusable="false"
      >
        <text
          className="stitch-title-fill"
          dominantBaseline="central"
          textAnchor="middle"
          x="50%"
          y="50%"
          xmlSpace="preserve"
        >
          {text}
        </text>
        <text
          className="stitch-title-outline"
          dominantBaseline="central"
          textAnchor="middle"
          x="50%"
          y="50%"
          xmlSpace="preserve"
        >
          {text}
        </text>
        <text
          className="stitch-title-thread"
          dominantBaseline="central"
          textAnchor="middle"
          x="50%"
          y="50%"
          xmlSpace="preserve"
        >
          {text}
        </text>
      </svg>
    </span>
  );
}
