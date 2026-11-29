import { normalizeMacroKey, type MacroMap } from '@/lib/macros/macros';
import { escapeHtml } from '@/lib/posts/html';

const EMAIL_MACRO_TOKEN = /\{\{\s*macros-([a-z0-9][a-z0-9_-]*)\s*\}\}/gi;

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
 */
export function renderEmailMacros(template: string, macros: MacroMap): string {
  if (!template || !Object.keys(macros).length) return template;

  return template.replace(EMAIL_MACRO_TOKEN, (match, key: string) => {
    const value = macroValue(macros, key);
    return value === null ? match : escapeHtml(value);
  });
}

/** Resolve macro tokens in a plain-text email field such as a subject. */
export function renderEmailMacrosText(template: string, macros: MacroMap): string {
  if (!template || !Object.keys(macros).length) return template;

  return template.replace(EMAIL_MACRO_TOKEN, (match, key: string) => {
    const value = macroValue(macros, key);
    return value === null ? match : value;
  });
}
