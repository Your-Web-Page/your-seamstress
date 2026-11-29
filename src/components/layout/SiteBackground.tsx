/**
 * Site background: a static set of CSS/SVG layers behind every page.
 *
 * This used to mount a canvas that redrew drifting stitch particles every
 * animation frame and listened to mousemove/scroll. The texture is decorative,
 * so it is rendered entirely in HTML/CSS now: no hydration, no animation loop
 * and no scroll or pointer listeners on the main thread.
 */
export function SiteBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Clean base layer */}
      <div className="absolute inset-0 bg-background" />

      {/* Light mode: magenta warmth on pale pink */}
      <div
        className="ambient-1 absolute -right-24 -top-32 h-[550px] w-[550px] rounded-full opacity-30 blur-[110px] dark:opacity-0 sm:h-[700px] sm:w-[700px]"
        style={{ background: 'radial-gradient(circle, #f9c9dd 0%, transparent 68%)' }}
      />
      <div
        className="ambient-2 absolute -left-20 top-[40%] h-[450px] w-[450px] rounded-full opacity-[0.14] blur-[100px] dark:opacity-0 sm:h-[600px] sm:w-[600px]"
        style={{ background: 'radial-gradient(circle, #b11852 0%, transparent 65%)' }}
      />

      {/* Dark mode: blush light and deep wine warmth on burgundy */}
      <div
        className="ambient-1 absolute -right-20 -top-24 hidden h-[550px] w-[550px] rounded-full blur-[110px] dark:block dark:opacity-20 sm:h-[700px] sm:w-[700px]"
        style={{ background: 'radial-gradient(circle, #f9c9dd 0%, transparent 68%)' }}
      />
      <div
        className="ambient-2 absolute -left-20 top-[40%] hidden h-[450px] w-[450px] rounded-full blur-[100px] dark:block dark:opacity-40 sm:h-[600px] sm:w-[600px]"
        style={{ background: 'radial-gradient(circle, #a23b63 0%, transparent 65%)' }}
      />
      <div
        className="ambient-2 absolute -bottom-40 left-[30%] hidden h-[520px] w-[820px] rounded-full blur-[130px] dark:block dark:opacity-20"
        style={{ background: 'radial-gradient(ellipse, #651631 0%, transparent 68%)' }}
      />

      {/* Woven fabric texture */}
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.055]"
        style={{
          backgroundImage: `
            repeating-linear-gradient(0deg, transparent 0 9px, currentColor 9px 10px),
            repeating-linear-gradient(90deg, transparent 0 9px, currentColor 9px 10px)
          `,
        }}
      />

      {/* Tailor's running stitch grid */}
      <svg
        className="absolute inset-0 h-full w-full text-foreground opacity-[0.09] dark:opacity-[0.11]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="site-running-stitch" width="180" height="180" patternUnits="userSpaceOnUse">
            <path
              d="M0 90h180M90 0v180"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="7 9"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#site-running-stitch)" />
      </svg>

      {/* Loose thread paths */}
      <svg
        className="absolute inset-0 h-full w-full text-foreground opacity-[0.05] dark:opacity-[0.075]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M-80 690C210 520 430 810 720 650S1150 330 1520 500"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="11 10"
        />
        <path
          d="M-60 210C260 330 430 70 720 190S1160 430 1500 300"
          stroke="currentColor"
          strokeWidth="0.8"
          strokeDasharray="2 11"
        />
        <path
          d="M-120 1010C170 820 410 1090 730 900S1210 610 1560 820"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 15"
        />
        <circle
          cx="1180"
          cy="250"
          r="210"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="1 13"
        />
      </svg>

      {/* Selvage edge: the finished edge of a bolt of cloth */}
      <div className="absolute inset-y-0 left-0 hidden w-3 border-r border-dashed border-primary/20 lg:block" />

      {/* Fine fabric grain */}
      <div
        className="absolute inset-0 opacity-[0.02] mix-blend-overlay dark:opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}
