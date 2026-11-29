'use client';

/** Module for theme provider (components/layout/ThemeProvider.tsx). */

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ComponentProps } from 'react';

/**
 * next-themes renders its own no-flash script with hydration warnings
 * suppressed. Do not change its script props between the server and the
 * browser: that makes the client render a different script element than the
 * server and causes a React hydration warning.
 */
export function ThemeProvider(props: ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props} />;
}
