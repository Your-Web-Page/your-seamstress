/** CMS macro text renderer that links values when a URL is configured. */

import { TextLink } from '@/components/content/TextLink';
import { macroHref, type MacroDefinition } from '@/lib/macros/macros';

/** Macro definition or partial macro-like object accepted by {@link MacroText}. */
export type MacroLike =
  | MacroDefinition
  | {
      key?: string;
      value?: string | null;
      url?: string | null;
      newTab?: boolean | null;
      link?: { url?: string | null; newTab?: boolean | null } | null;
    };

/** Props for the {@link MacroText} component. */
interface MacroTextProps {
  macro?: MacroLike | null;
  className?: string;
  linkClassName?: string;
}

/**
 * Renders a CMS macro value. When the macro has a link URL configured, it
 * renders as a `TextLink`; otherwise it renders as plain text.
 */
export function MacroText({ macro, className, linkClassName }: MacroTextProps) {
  const value = typeof macro?.value === 'string' ? macro.value.trim() : '';
  if (!value) return null;

  const nestedLink = macro && 'link' in macro ? macro.link : undefined;
  const url =
    (typeof macro?.url === 'string' ? macro.url : undefined) ??
    (typeof nestedLink?.url === 'string' ? nestedLink.url : undefined) ??
    null;
  const newTab = Boolean(macro?.newTab ?? nestedLink?.newTab);
  const href = macroHref({
    key: typeof macro?.key === 'string' ? macro.key : undefined,
    value,
    url,
  });

  if (href) {
    return (
      <TextLink href={href} newTab={newTab} className={linkClassName ?? className}>
        {value}
      </TextLink>
    );
  }

  return className ? <span className={className}>{value}</span> : <>{value}</>;
}
