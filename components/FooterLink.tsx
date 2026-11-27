import Link from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';

export const footerLinkClassName =
  'inline-block w-fit font-sans text-copy font-normal tracking-normal text-muted-foreground underline decoration-transparent underline-offset-4 transition-colors hover:text-primary-strong hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

interface FooterLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'className' | 'children'> {
  href: string;
  children: ReactNode;
  className?: string;
  newTab?: boolean;
}

/** Every text link in the footer shares this one appearance. */
export function FooterLink({
  href,
  children,
  className,
  newTab = false,
  ...props
}: FooterLinkProps) {
  const linkProps = {
    className: [footerLinkClassName, className].filter(Boolean).join(' '),
    href,
    ...(newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {}),
    ...props,
  };
  const isExternal = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href);

  if (isExternal) {
    return <a {...linkProps}>{children}</a>;
  }

  return <Link {...linkProps}>{children}</Link>;
}
