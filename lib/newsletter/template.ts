import { EMAIL_THEME } from '@/lib/email/layout';

/**
 * Dynamic values an admin can drop into the subscriber email HTML. Tokens are
 * replaced in a single pass, so text inside a rendered value is never treated
 * as another token.
 */
export const SUBSCRIBER_EMAIL_TOKENS = [
  'header',
  'label',
  'title',
  'excerpt',
  'hero',
  'content',
  'readMoreButton',
  'footer',
  'articleUrl',
  'unsubscribeUrl',
  'brand',
  'publishDate',
  'location',
  'socialLinks',
] as const;

export const SUBSCRIBER_EMAIL_TOKEN_HELP = SUBSCRIBER_EMAIL_TOKENS.map(
  (token) => `{{${token}}}`,
).join(', ');

export type SubscriberEmailToken = (typeof SUBSCRIBER_EMAIL_TOKENS)[number];
export type SubscriberEmailTokens = Record<SubscriberEmailToken, string>;

/**
 * The built-in issue email body. It is inserted inside the branded email card
 * (the `emailDocument` shell), so the HTML here contains table rows only.
 */
export const DEFAULT_SUBSCRIBER_EMAIL_HTML = `{{header}}
      <tr><td class="email-pad" style="padding:46px 36px 0;">
        {{label}}
        <h1 class="email-title" style="margin:0 0 20px;color:${EMAIL_THEME.primaryStrong};font-family:${EMAIL_THEME.serif};font-size:46px;font-weight:400;letter-spacing:-0.025em;line-height:1.04;">{{title}}</h1>
        <p style="margin:0;color:${EMAIL_THEME.body};font-family:${EMAIL_THEME.sans};font-size:17px;line-height:1.7;">{{excerpt}}</p>
      </td></tr>
      {{hero}}
      <tr><td class="email-pad" style="padding:38px 36px 0;"><div style="border-top:1px solid ${EMAIL_THEME.rule};font-size:0;line-height:0;">&nbsp;</div></td></tr>
      <tr><td class="email-pad" style="padding:30px 36px 8px;color:${EMAIL_THEME.body};font-family:${EMAIL_THEME.sans};font-size:16px;line-height:1.78;">{{content}}{{readMoreButton}}</td></tr>
      {{footer}}`;

/**
 * Fill the editable template. A blank template falls back to the built-in
 * design, and the unsubscribe footer is appended whenever the custom HTML does
 * not include it, so every subscriber email keeps a working opt-out link.
 */
export function renderSubscriberEmailHtml(
  template: string | null | undefined,
  tokens: SubscriberEmailTokens,
): string {
  const source = template?.trim() || DEFAULT_SUBSCRIBER_EMAIL_HTML;
  const html = source.replace(
    /\{\{\s*([a-zA-Z][a-zA-Z0-9]*)\s*\}\}/g,
    (match, name: string) => (tokens as Record<string, string>)[name] ?? match,
  );

  if (/\{\{\s*(?:footer|unsubscribeUrl)\s*\}\}/.test(source)) return html;

  return `${html}${tokens.footer ?? ''}`;
}
