import { Fragment, type ReactNode } from 'react';
import {
  RichText,
  defaultJSXConverters,
  type JSXConverters,
} from '@payloadcms/richtext-lexical/react';
import { autoLinkSegments } from '@/lib/autolink';

const defaultText = defaultJSXConverters.text as ((args: any) => ReactNode) | undefined;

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
          <a
            key={`${segment.href}-${index}`}
            className="font-medium text-primary-strong underline underline-offset-2"
            href={segment.href}
          >
            {renderText(args, segment.value)}
          </a>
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

/** One renderer for every rich text field, so auto-linking can never be missed. */
export function LexicalContent({ data, converters, className }: LexicalContentProps) {
  if (!data) return null;

  const merged = {
    ...defaultJSXConverters,
    ...(converters ?? {}),
    text: textWithAutoLinks,
  } as unknown as JSXConverters;

  return <RichText className={className} converters={merged} data={data as any} />;
}
