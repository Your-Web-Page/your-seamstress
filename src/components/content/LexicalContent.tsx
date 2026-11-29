/** Lexical rich-text renderers with shared link and macro inline-block converters. */

import { type ReactNode } from 'react';
import {
  RichText,
  defaultJSXConverters,
  type JSXConverters,
} from '@payloadcms/richtext-lexical/react';
import { MacroText, type MacroLike } from '@/components/content/MacroText';
import { TextLink } from '@/components/content/TextLink';

/** Every explicit rich-text link gets the shared inline treatment. */
function richTextLink({ node, nodesToJSX }: any): ReactNode {
  const fields = node.fields ?? {};
  return (
    <TextLink href={fields.url || '#'} newTab={Boolean(fields.newTab)}>
      {nodesToJSX({ nodes: node.children })}
    </TextLink>
  );
}

/**
 * Fallback renderer for Macro inline blocks if a Lexical document was not
 * already resolved server-side (e.g. unpopulated or live-preview payloads).
 */
function macroInlineBlock({ node }: any): ReactNode {
  const macro = node?.fields?.macro as MacroLike | undefined;
  if (!macro || typeof macro !== 'object') return null;
  return <MacroText macro={macro} />;
}

/** Props for {@link LexicalContent} and {@link InlineLexicalContent}. */
interface LexicalContentProps {
  data: unknown;
  converters?: JSXConverters;
  className?: string;
}

/** Paragraphs become inline spans so rich text can sit inside a heading without
 * block wrappers. A real element is required: the converter adds a `dir` prop
 * to direction-aware nodes, which React rejects on a Fragment. */
function inlineParagraph({ node, nodesToJSX }: any): ReactNode {
  return <span dir={node.direction === 'rtl' ? 'rtl' : undefined}>{nodesToJSX({ nodes: node.children })}</span>;
}

/** Shared link and macro converters used by every Lexical renderer. */
const SHARED_CONVERTERS = {
  autolink: richTextLink,
  link: richTextLink,
  inlineBlocks: {
    macro: macroInlineBlock,
  },
} as const;

/**
 * Renders a rich-text value without block wrappers. Use this where the field is
 * already inside a heading or another inline element.
 */
export function InlineLexicalContent({ data, className }: Omit<LexicalContentProps, 'converters'>) {
  if (!data) return null;

  const merged = {
    ...defaultJSXConverters,
    ...SHARED_CONVERTERS,
    paragraph: inlineParagraph,
  } as unknown as JSXConverters;

  return (
    <RichText
      className={className}
      converters={merged}
      data={data as any}
      disableContainer
    />
  );
}

/** One renderer for every rich text field, with consistent link and macro treatment. */
export function LexicalContent({ data, converters, className }: LexicalContentProps) {
  if (!data) return null;

  const merged = {
    ...defaultJSXConverters,
    ...(converters ?? {}),
    ...SHARED_CONVERTERS,
    inlineBlocks: {
      ...(converters?.inlineBlocks ?? {}),
      ...SHARED_CONVERTERS.inlineBlocks,
    },
  } as unknown as JSXConverters;

  return <RichText className={className} converters={merged} data={data as any} />;
}
