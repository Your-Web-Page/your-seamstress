/** Module for reveal (components/layout/Reveal.tsx). */
import type { ReactNode } from 'react';
import { cn } from '@your-web-page/yourweb-core/lib/utils';

/** RevealProps interface. */
interface RevealProps {
  children: ReactNode;
  className?: string;
}

/**
 * Static layout wrapper. Motion was removed so content paints once, straight
 * away, with no scroll-driven or navigation-driven animation.
 */
export function Reveal({ children, className }: RevealProps) {
  return <div className={cn('max-w-full', className)}>{children}</div>;
}
