export const EMAIL_ALEX_BRUSH_STACK =
  "'Alex Brush', 'Brush Script MT', 'Segoe Script', 'Comic Sans MS', cursive";

/** Google Fonts import for the script wordmark. Email clients that strip
 * webfonts fall back to the cursive stack above rather than Arial. */
export const EMAIL_FONT_STYLE =
  "<style>@import url('https://fonts.googleapis.com/css2?family=Alex+Brush&display=swap');</style>";

type EmailWordmarkOptions = {
  brand: string;
  href: string;
  tagline?: string;
};

/** A text wordmark instead of an image, so the logo still renders when images
 * are blocked. Pass already-escaped brand and href values. */
export function emailWordmarkHtml({
  brand,
  href,
  tagline = 'Tailoring & Embroidery',
}: EmailWordmarkOptions): string {
  return `<a href="${href}" style="display:inline-block;text-decoration:none;"><span style="display:block;color:#b11852;font-family:${EMAIL_ALEX_BRUSH_STACK};font-size:44px;font-weight:400;line-height:1;letter-spacing:0.01em;">${brand}</span><span style="display:block;width:58px;height:1px;margin:10px auto 7px;background:#b11852;"></span><span style="display:block;color:#8a1240;font-family:'Courier New',monospace;font-size:10px;font-weight:700;letter-spacing:0.2em;line-height:1.4;text-transform:uppercase;">${tagline}</span></a>`;
}
