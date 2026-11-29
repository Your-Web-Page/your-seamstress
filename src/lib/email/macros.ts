/** Macro token resolution helpers for HTML and plain-text email templates. */

import { normalizeMacroKey, type MacroMap } from '@/lib/macros/macros';
import { escapeHtml } from '@/lib/posts/html';

const EMAIL_MACRO_TOKEN = /\{\{\s*macros-([a-z0-9][a-z0-9_-]*)\s*\}\}/gi;

/**
 * Look up a macro value by key, returning `null` if not found.
 * @param macros - Map of normalized macro keys to macro definitions.
 * @param key - Raw macro key extracted from a template token.
 */
function macroValue(
  macros: MacroMap,
  key: string,
): string | null {
  const macro = macros[normalizeMacroKey(key)];
  return macro ? macro.value : null;
}

/**
 * Resolve `{{macros-key}}` tokens for email HTML. The value is escaped before
 * it is inserted, so a macro cannot inject markup into the email template.
 * This is intentionally email-only; website content uses inline macro blocks.
 * @param template - Email HTML template containing macro tokens.
 * @param macros - Map of available macros.
 */
export function renderEmailMacros(template: string, macros: MacroMap): string {
  if (!template || !Object.keys(macros).length) return template;

  return template.replace(EMAIL_MACRO_TOKEN, (match, key: string) => {
    const value = macroValue(macros, key);
    return value === null ? match : escapeHtml(value);
  });
}

/**
 * Resolve macro tokens in a plain-text email field such as a subject.
 * @param template - Plain-text template containing macro tokens.
 * @param macros - Map of available macros.
 */
export function renderEmailMacrosText(template: string, macros: MacroMap): string {
  if (!template || !Object.keys(macros).length) return template;

  return template.replace(EMAIL_MACRO_TOKEN, (match, key: string) => {
    const value = macroValue(macros, key);
    return value === null ? match : value;
  });
}
