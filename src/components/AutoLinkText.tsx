import { Fragment } from 'react';
import { TextLink } from '@/components/TextLink';
import { autoLinkSegments } from '@/lib/autolink';

interface AutoLinkTextProps {
  text?: string | null;
  linkClassName?: string;
}

/** Use anywhere plain copy is rendered so contact details stay tappable. */
export function AutoLinkText({ text, linkClassName }: AutoLinkTextProps) {
  const value = text ?? '';
  const segments = autoLinkSegments(value);

  if (segments.length === 1 && segments[0].type === 'text') {
    return <>{value}</>;
  }

  return (
    <>
      {segments.map((segment, index) =>
        segment.href ? (
          <TextLink key={`${segment.href}-${index}`} className={linkClassName} href={segment.href}>
            {segment.value}
          </TextLink>
        ) : (
          <Fragment key={index}>{segment.value}</Fragment>
        ),
      )}
    </>
  );
}
