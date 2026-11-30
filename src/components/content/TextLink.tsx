/** Shared inline text link component for internal Next.js routes and external URLs. */

import Link from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { cn } from '@abdulmalik813/yourweb-core/lib/utils';

/** The one underline-on-hover treatment for links that sit inside copy. */
export const textLinkClassName =
  'font-medium text-primary-strong no-underline decoration-current underline-offset-4 transition-colors hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/** TextLinkProps interface. */
interface TextLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'className' | 'children'> {
  href: string;
  children: ReactNode;
  className?: string;
  newTab?: boolean;
}

/** Use for inline links in body copy, cards and other plain text. */
export function TextLink({
  href,
  children,
  className,
  newTab = false,
  ...props
}: TextLinkProps) {
  const linkProps = {
    'data-slot': 'text-link',
    className: cn(textLinkClassName, className),
    href,
    ...(newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {}),
    ...props,
  };
  const isExternal = /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(href);

  if (isExternal) {
    return <a {...linkProps}>{children}</a>;
  }

  return <Link {...linkProps}>{children}</Link>;
}
