import { EMAIL_FONT_STYLE, emailWordmarkHtml } from './brand';

/**
 * The email palette mirrors the site: pale pink paper, wine ink and the
 * magenta stitch accent. Keep values inline because email clients do not load
 * the site stylesheet.
 */
export const EMAIL_THEME = {
  page: '#fce6ef',
  ink: '#2f0b1c',
  body: '#4a2435',
  muted: '#765061',
  primary: '#b11852',
  primaryStrong: '#8a1240',
  rule: 'rgba(177, 24, 82, 0.22)',
  sans: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  serif: "'Iowan Old Style', Baskerville, 'Palatino Linotype', Georgia, serif",
  mono: "'Courier New', Courier, monospace",
} as const;

type EmailDocumentArgs = {
  title: string;
  preheader?: string;
  content: string;
};

/** A rounded, bordered email card on the site's pale-pink canvas. */
export function emailDocument({ title, preheader = '', content }: EmailDocumentArgs): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${title}</title>${EMAIL_FONT_STYLE}<style>@media only screen and (max-width:620px){.email-title{font-size:34px!important;line-height:1.12!important}.email-tight{padding-left:14px!important;padding-right:14px!important}}</style></head>
<body style="margin:0;padding:0;background:${EMAIL_THEME.page};color:${EMAIL_THEME.ink};font-family:${EMAIL_THEME.sans};">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>` : ''}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:${EMAIL_THEME.page};"><tr><td align="center" style="padding:26px 14px 40px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:620px;border-collapse:separate;border-spacing:0;background:#fffafc;border:1px solid ${EMAIL_THEME.rule};border-radius:24px;overflow:hidden;">
      ${content}
    </table>
  </td></tr></table>
</body></html>`;
}

type EmailHeaderArgs = {
  brand: string;
  href: string;
  tagline?: string;
};

/** Centered wordmark followed by a single loose stitch line. */
export function emailHeader({ brand, href, tagline }: EmailHeaderArgs): string {
  return `<tr><td align="center" style="padding:24px 8px 0;">${emailWordmarkHtml({ brand, href, tagline })}</td></tr>
      <tr><td style="padding:24px 8px 0;"><div style="border-top:1px dashed #d39ab2;font-size:0;line-height:0;">&nbsp;</div></td></tr>`;
}

type EmailFooterArgs = {
  brand: string;
  location?: string;
  socialHtml?: string;
  unsubscribeUrl?: string;
  note?: string;
};

/** A quiet, centered footer with no grey panel or box around it. */
export function emailFooter({
  brand,
  location = '',
  socialHtml = '',
  unsubscribeUrl = '',
  note = '',
}: EmailFooterArgs): string {
  return `<tr><td style="padding:36px 8px 40px;">
        <div style="border-top:1px dashed #d39ab2;font-size:0;line-height:0;">&nbsp;</div>
        <p style="margin:22px 0 0;text-align:center;color:${EMAIL_THEME.primaryStrong};font-family:${EMAIL_THEME.serif};font-size:20px;line-height:1.3;">${brand}</p>
        ${location ? `<p style="margin:8px 0 0;text-align:center;color:${EMAIL_THEME.muted};font-family:${EMAIL_THEME.sans};font-size:13px;line-height:1.7;">${location}</p>` : ''}
        ${socialHtml ? `<p style="margin:14px 0 0;text-align:center;color:${EMAIL_THEME.muted};font-family:${EMAIL_THEME.sans};font-size:13px;line-height:1.7;">${socialHtml}</p>` : ''}
        ${unsubscribeUrl ? `<p style="margin:16px 0 0;text-align:center;"><a href="${unsubscribeUrl}" style="color:${EMAIL_THEME.muted};font-family:${EMAIL_THEME.sans};font-size:12px;line-height:1.6;text-decoration:underline;">Unsubscribe</a></p>` : ''}
        ${note ? `<p style="margin:14px 0 0;text-align:center;color:${EMAIL_THEME.muted};font-family:${EMAIL_THEME.sans};font-size:12px;line-height:1.7;">${note}</p>` : ''}
      </td></tr>`;
}

export function emailLabel(text: string): string {
  return `<p style="margin:0 0 12px;color:${EMAIL_THEME.primary};font-family:${EMAIL_THEME.mono};font-size:11px;font-weight:700;letter-spacing:0.16em;line-height:1.5;text-transform:uppercase;">${text}</p>`;
}

export function emailButton(href: string, label: string): string {
  return `<p style="margin:30px 0 0;"><a href="${href}" style="display:inline-block;background:${EMAIL_THEME.primary};color:${EMAIL_THEME.page};font-family:${EMAIL_THEME.sans};font-size:14px;font-weight:700;line-height:1.2;text-decoration:none;padding:14px 26px;border-radius:999px;">${label}</a></p>`;
}
