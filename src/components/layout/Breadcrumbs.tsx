/** Module for breadcrumbs (components/layout/Breadcrumbs.tsx). */
import { Fragment } from 'react';
import Link from 'next/link';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

/** BreadcrumbItem interface. */
export interface BreadcrumbItem {
  label: string;
  href?: string;
}

/** Render a hierarchical breadcrumb trail with links for ancestor segments. */
export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <Breadcrumb suppressHydrationWarning>
      <BreadcrumbList suppressHydrationWarning>
        {items.map((item, index) => (
          <Fragment key={`${item.label}-${index}`}>
            <BreadcrumbItem suppressHydrationWarning>
              {item.href ? (
                <BreadcrumbLink asChild suppressHydrationWarning>
                  <Link href={item.href}>{item.label}</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage suppressHydrationWarning>
                  {item.label}
                </BreadcrumbPage>
              )}
            </BreadcrumbItem>
            {index < items.length - 1 ? <BreadcrumbSeparator><span aria-hidden="true">/</span></BreadcrumbSeparator> : null}
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
