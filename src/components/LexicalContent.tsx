import { Fragment, type ReactNode } from 'react';
import {
  RichText,
  defaultJSXConverters,
  type JSXConverters,
} from '@payloadcms/richtext-lexical/react';
import { TextLink } from '@/components/TextLink';
import { autoLinkSegments } from '@/lib/autolink';

const defaultText = defaultJSXConverters.text as ((args: any) => ReactNode) | undefined;

/** Every explicit or automatic rich-text link gets the shared inline treatment. */
function richTextLink({ node, nodesToJSX }: any): ReactNode {
  const fields = node.fields ?? {};
  return (
    <TextLink href={fields.url || '#'} newTab={Boolean(fields.newTab)}>
      {nodesToJSX({ nodes: node.children })}
    </TextLink>
  );
}

function renderText(args: any, text: string): ReactNode {
  return defaultText ? defaultText({ ...args, node: { ...args.node, text } }) : text;
}

/** Text nodes keep their bold/italic formatting, split around the links. */
function textWithAutoLinks(args: any): ReactNode {
  const text = typeof args.node?.text === 'string' ? args.node.text : '';
  const alreadyLinked = args.parent?.type === 'link' || args.parent?.type === 'autolink';

  if (!text || alreadyLinked) {
    return defaultText ? defaultText(args) : text;
  }

  const segments = autoLinkSegments(text);
  if (segments.every((segment) => !segment.href)) {
    return defaultText ? defaultText(args) : text;
  }

  return (
    <>
      {segments.map((segment, index) =>
        segment.href ? (
          <TextLink key={`${segment.href}-${index}`} href={segment.href}>
            {renderText(args, segment.value)}
          </TextLink>
        ) : (
          <Fragment key={index}>{renderText(args, segment.value)}</Fragment>
        ),
      )}
    </>
  );
}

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

/**
 * Renders a rich-text value without block wrappers. Use this where the field is
 * already inside a heading or another inline element.
 */
export function InlineLexicalContent({ data, className }: Omit<LexicalContentProps, 'converters'>) {
  if (!data) return null;

  const merged = {
    ...defaultJSXConverters,
    autolink: richTextLink,
    link: richTextLink,
    text: textWithAutoLinks,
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

/** One renderer for every rich text field, so auto-linking can never be missed. */
export function LexicalContent({ data, converters, className }: LexicalContentProps) {
  if (!data) return null;

  const merged = {
    ...defaultJSXConverters,
    ...(converters ?? {}),
    autolink: richTextLink,
    link: richTextLink,
    text: textWithAutoLinks,
  } as unknown as JSXConverters;

  return <RichText className={className} converters={merged} data={data as any} />;
}
