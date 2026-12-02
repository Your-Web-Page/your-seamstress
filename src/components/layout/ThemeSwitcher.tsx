'use client';

/** Module for theme switcher (components/layout/ThemeSwitcher.tsx). */

import { useEffect, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { Monitor, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

const subscribeToHydration = () => () => {};
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

/** Button cycling through light, dark, and system colour themes. */
export function ThemeSwitcher() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  // next-themes applies the class in its own effect, so read the paper token
  // just after the commit and keep the browser chrome in step with the theme.
  useEffect(() => {
    if (!mounted || !resolvedTheme) return;
    const timer = window.setTimeout(() => {
      const color = getComputedStyle(document.documentElement)
        .getPropertyValue('--paper')
        .trim();
      if (!color) return;
      document
        .querySelectorAll('meta[name="theme-color"]')
        .forEach((meta) => meta.setAttribute('content', color));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [mounted, resolvedTheme]);

  const CurrentThemeIcon = !mounted || theme === 'system'
    ? Monitor
    : theme === 'dark'
      ? Moon
      : Sun;
  const nextTheme = theme === 'light'
    ? 'dark'
    : theme === 'dark'
      ? 'system'
      : 'light';
  const themeLabel = mounted
    ? `Theme: ${theme || 'system'}. Activate to switch to ${nextTheme}.`
    : 'Switch color theme';

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={themeLabel}
      title={themeLabel}
      onClick={() => setTheme(nextTheme)}
    >
      <CurrentThemeIcon aria-hidden="true" />
    </Button>
  );
}
