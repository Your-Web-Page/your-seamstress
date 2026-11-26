'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ComponentProps } from 'react';

/**
 * next-themes renders its no-flash <script> inside a Client Component. React 19
 * warns when an executable script tag is rendered on the client, so the
 * client-side copy is downgraded to an inert data block. The server-rendered
 * copy still runs before paint, and next-themes re-applies the theme in an
 * effect after hydration.
 */
const inertScriptProps = { type: 'application/json' } as const;

export function ThemeProvider(props: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      {...props}
      scriptProps={typeof window === 'undefined' ? undefined : inertScriptProps}
    />
  );
}
