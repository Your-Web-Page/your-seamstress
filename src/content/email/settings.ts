/**
 * This site's email design tokens.
 *
 * Every brand colour, wordmark font, tagline and email template belongs here.
 * The site's renderer in `post-email.ts` uses these tokens; core only delivers
 * the finished HTML. The timezone is configured on the site definition and is
 * shared by post dates, feeds, structured data and form-email timestamps.
 */

/** Seamstress email palette and type, mirrored by the site and email seed. */
export const SITE_EMAIL = {
  theme: {
    page: '#f4e3ea',
    card: '#fffbf8',
    ink: '#2b0a18',
    body: '#4b2a39',
    muted: '#7c5565',
    primary: '#a3124a',
    primaryStrong: '#6f0d31',
    wine: '#4a0b23',
    footer: '#35081b',
    blush: '#faeaef',
    rose: '#e6aec2',
    rule: 'rgba(111, 13, 49, 0.16)',
    onDark: '#d5a8b9',
    onDarkMuted: '#b98da0',
    separator: '#9c7185',
    sans: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    serif: "'Iowan Old Style', Baskerville, 'Palatino Linotype', Georgia, serif",
    mono: "'Courier New', Courier, monospace",
  },
  fontStack: "'Alex Brush', 'Brush Script MT', 'Segoe Script', 'Comic Sans MS', cursive",
  fontStyle:
    "<style>@import url('https://fonts.googleapis.com/css2?family=Alex+Brush&display=swap');</style>",
  tagline: 'Tailoring & Embroidery',
  timeZone: 'America/Halifax',
} as const;
