/** Module for grid (components/layout/Grid.tsx). */
import type { ReactNode } from 'react';
import { cn } from '@abdulmalik813/yourweb-core/lib/utils';

/** GridProps interface. */
interface GridProps {
  columns: 2 | 3 | 4;
  children: ReactNode;
  className?: string;
}

/** Responsive 2-, 3-, or 4-column card grid container. */
export function Grid({ columns, children, className = '' }: GridProps) {
  const columnClasses =
    columns === 2
      ? 'sm:grid-cols-2'
      : columns === 3
        ? 'sm:grid-cols-2 lg:grid-cols-3'
        : 'sm:grid-cols-2 lg:grid-cols-4';

  return (
    <div
      className={cn(
        'grid min-w-0 grid-cols-1 gap-5',
        columnClasses,
        className
      )}
    >
      {children}
    </div>
  );
}
