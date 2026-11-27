import { Fragment } from 'react';
import { autoLinkSegments } from '@/lib/autolink';

interface AutoLinkTextProps {
  text?: string | null;
  linkClassName?: string;
}

/** Use anywhere plain copy is rendered so contact details stay tappable. */
export function AutoLinkText({
  text,
  linkClassName = 'font-medium text-primary-strong underline underline-offset-2',
}: AutoLinkTextProps) {
  const value = text ?? '';
  const segments = autoLinkSegments(value);

  if (segments.length === 1 && segments[0].type === 'text') {
    return <>{value}</>;
  }

  return (
    <>
      {segments.map((segment, index) =>
        segment.href ? (
          <a key={`${segment.href}-${index}`} className={linkClassName} href={segment.href}>
            {segment.value}
          </a>
        ) : (
          <Fragment key={index}>{segment.value}</Fragment>
        ),
      )}
    </>
  );
}
