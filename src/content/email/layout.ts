/**
 * This site's HTML email layout.
 *
 * The colour palette, script wordmark, tagline and footer treatment are site
 * content, not core concerns. Forms and the site's post-email renderer import
 * these helpers; core only transports the finished HTML.
 */
import { SITE_EMAIL } from './settings';

/** Arguments for wrapping email content in the outer HTML document. */
type EmailDocumentArgs = {
  title: string;
  preheader?: string;
  content: string;
};

/** A warm ivory card framed by a thin wine rule on rose paper. */
export function emailDocument({ title, preheader = '', content }: EmailDocumentArgs): string {
  const { theme } = SITE_EMAIL;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${title}</title>${SITE_EMAIL.fontStyle}<style>@media only screen and (max-width:620px){.email-pad{padding-left:22px!important;padding-right:22px!important}.email-title{font-size:34px!important;line-height:1.08!important}.email-header{padding:28px 18px 24px!important}.email-footer{padding:30px 20px 32px!important}.email-field-label{display:block!important;width:auto!important;padding:14px 0 0!important;border-bottom:0!important}.email-field-value{display:block!important;padding:2px 0 14px!important}}</style></head>
<body style="margin:0;padding:0;background:${theme.page};color:${theme.ink};font-family:${theme.sans};-webkit-text-size-adjust:100%;">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>` : ''}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:${theme.page};"><tr><td align="center" style="padding:30px 12px 46px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:640px;border-collapse:separate;border-spacing:0;background:${theme.card};border:1px solid ${theme.rule};border-radius:6px;overflow:hidden;">
      ${content}
    </table>
  </td></tr></table>
</body></html>`;
}

/**
 * The hero card for the subscriber email: the Post or Settings image above the
 * excerpt, linked to the article. Tokens are filled by core at send time.
 */
function emailHeroCard(): string {
  const { theme } = SITE_EMAIL;

  return `<tr><td class="email-pad" style="padding:34px 36px 0;"><a href="{{articleUrl}}" style="display:block;text-decoration:none;"><img alt="{{heroAlt}}" src="{{heroUrl}}" style="display:block;width:100%;max-width:568px;height:auto;border:1px solid ${theme.rule};border-radius:4px;" width="568"></a></td></tr>
`;
}

/**
 * Add the hero card to a template saved before `{{heroUrl}}` existed.
 * The card goes directly after the masthead so an edited design keeps its
 * order; a template that already has the token is returned untouched.
 */
export function insertEmailHero(template: string): string {
  if (!template || template.includes('{{heroUrl}}')) return template;
  const rule = /(<td style="height:4px;background:[^;]+;font-size:0;line-height:0;">&nbsp;<\/td><\/tr>\n?)/;
  if (rule.test(template)) return template.replace(rule, `$1          ${emailHeroCard()}`);
  return template.replace('{{content}}', `${emailHeroCard()}{{content}}`);
}

/** Arguments for rendering the email masthead header. */
type EmailHeaderArgs = {
  brand: string;
  href: string;
  tagline?: string;
};

/** Deep wine masthead with the script wordmark and a thin raspberry edge. */
export function emailHeader({ brand, href, tagline = SITE_EMAIL.tagline }: EmailHeaderArgs): string {
  const { theme } = SITE_EMAIL;

  return `<tr><td class="email-header" style="background:${theme.wine};padding:36px 24px 30px;text-align:center;"><a href="${href}" style="display:inline-block;text-decoration:none;"><span style="display:block;color:${theme.page};font-family:${SITE_EMAIL.fontStack};font-size:48px;font-weight:400;line-height:0.95;letter-spacing:0.01em;">${brand}</span><span style="display:block;width:34px;height:1px;margin:13px auto 10px;background:${theme.rose};opacity:0.55;"></span><span style="display:block;color:${theme.rose};font-family:'Courier New',monospace;font-size:9px;font-weight:700;letter-spacing:0.28em;line-height:1.4;text-transform:uppercase;">${tagline}</span></a></td></tr>
      <tr><td style="height:4px;background:${theme.primary};font-size:0;line-height:0;">&nbsp;</td></tr>`;
}

/** Arguments for rendering the email footer band. */
type EmailFooterArgs = {
  brand: string;
  location?: string;
  socialHtml?: string;
  unsubscribeUrl?: string;
  note?: string;
};

/** A dark wine close with the brand, contact line, social links and opt-out. */
export function emailFooter({
  brand,
  location = '',
  socialHtml = '',
  unsubscribeUrl = '',
  note = '',
}: EmailFooterArgs): string {
  const { theme } = SITE_EMAIL;

  return `<tr><td class="email-footer" style="background:${theme.footer};padding:36px 24px 38px;">
        <p style="margin:0;text-align:center;color:${theme.page};font-family:${theme.serif};font-size:25px;line-height:1.25;">${brand}</p>
        ${location ? `<p style="margin:8px 0 0;text-align:center;color:${theme.onDark};font-family:${theme.sans};font-size:12px;line-height:1.7;">${location}</p>` : ''}
        ${socialHtml ? `<p style="margin:14px 0 0;text-align:center;color:${theme.onDark};font-family:${theme.sans};font-size:12px;line-height:1.7;">${socialHtml}</p>` : ''}
        <div style="width:34px;height:1px;background:${theme.rose};opacity:0.5;margin:22px auto 0;font-size:0;line-height:0;">&nbsp;</div>
        ${unsubscribeUrl ? `<p style="margin:18px 0 0;text-align:center;"><a href="${unsubscribeUrl}" style="color:${theme.onDark};font-family:${theme.sans};font-size:11px;line-height:1.6;text-decoration:underline;">Unsubscribe</a></p>` : ''}
        ${note ? `<p style="margin:12px 0 0;text-align:center;color:${theme.onDarkMuted};font-family:${theme.sans};font-size:11px;line-height:1.7;">${note}</p>` : ''}
      </td></tr>`;
}

/** Social links sized for the dark footer band. */
export function emailSocialLinks(links: { label: string; href: string }[]): string {
  const { theme } = SITE_EMAIL;

  return links
    .map(
      ({ label, href }, index) =>
        `${index ? `<span style="color:${theme.onDarkMuted};"> &middot; </span>` : ''}<a href="${href}" style="color:${theme.rose};text-decoration:none;">${label}</a>`,
    )
    .join('');
}

/** Render an uppercase monospace section eyebrow label with a leading rule. */
export function emailLabel(text: string): string {
  const { theme } = SITE_EMAIL;

  return `<p style="margin:0 0 18px;color:${theme.primary};font-family:${theme.mono};font-size:10px;font-weight:700;letter-spacing:0.22em;line-height:1.5;text-transform:uppercase;"><span style="display:inline-block;width:22px;height:1px;background:${theme.primary};vertical-align:middle;margin-right:10px;"></span>${text}</p>`;
}

/**
 * Render a CTA button table for HTML emails.
 * @param href - Destination URL for the button link.
 * @param label - Visible button text.
 */
export function emailButton(href: string, label: string): string {
  const { theme } = SITE_EMAIL;

  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:30px 0 0;"><tr><td style="background:${theme.wine};border-radius:2px;"><a href="${href}" style="display:inline-block;color:${theme.card};font-family:${theme.mono};font-size:11px;font-weight:700;letter-spacing:0.16em;line-height:1.2;text-decoration:none;text-transform:uppercase;padding:17px 28px;">${label}</a></td></tr></table>`;
}
