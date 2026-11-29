/** Module for template (lib/posts/template.ts). */
import { renderEmailMacros } from '@/lib/email/macros';
import type { MacroMap } from '@/lib/macros/macros';

/**
 * Dynamic values an admin can drop into the subscriber email HTML. These are
 * Post and site values only; the email design belongs in the seeded HTML.
 * Tokens are replaced in a single pass, so text inside a rendered value is
 * never treated as another token.
 */
export const SUBSCRIBER_EMAIL_TOKENS = [
  'articleUrl',
  'content',
  'excerpt',
  'heroAlt',
  'heroUrl',
  'publishDate',
  'title',
  'unsubscribeUrl',
] as const;

/** Comma-separated placeholder help string shown in the CMS subscriber email template field. */
export const SUBSCRIBER_EMAIL_TOKEN_HELP = SUBSCRIBER_EMAIL_TOKENS.map(
  (token) => `{{${token}}}`,
).join(', ');

/** SubscriberEmailToken type. */
export type SubscriberEmailToken = (typeof SUBSCRIBER_EMAIL_TOKENS)[number];
/** SubscriberEmailTokens type. */
export type SubscriberEmailTokens = Record<SubscriberEmailToken, string>;

/**
 * Fill the editable subscriber email. A blank template renders nothing; the
 * complete document is seeded in `seed/email.ts`.
 */
export function renderSubscriberEmailHtml(
  template: string | null | undefined,
  tokens: SubscriberEmailTokens,
  macros: MacroMap = {},
): string {
  const source = template?.trim() ?? '';
  const html = source.replace(
    /\{\{\s*([a-zA-Z][a-zA-Z0-9]*)\s*\}\}/g,
    (match, name: string) => (tokens as Record<string, string>)[name] ?? match,
  );

  return renderEmailMacros(html, macros);
}
