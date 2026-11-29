'use client';

/**
 * Keeps the Posts collections out of the admin chrome while the Posts section
 * is switched off in Settings.
 *
 * Payload builds its nav and dashboard cards from a static config, so the
 * switch cannot hide a collection on its own. This reads the public settings
 * global and hides the Posts and Post Categories entries whenever it is off.
 */

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Admin collection paths that belong to the Posts section. */
const POSTS_COLLECTION_HREFS = [
  '/admin/collections/posts',
  '/admin/collections/post-categories',
];

/** Hide or restore the nav and dashboard entries for the Posts collections. */
export function PostsNavVisibility() {
  const pathname = usePathname();
  const disabled = useRef(false);

  useEffect(() => {
    let cancelled = false;

    /** Apply the current switch to whatever the admin has rendered. */
    const apply = () => {
      const links = document.querySelectorAll<HTMLAnchorElement>(
        POSTS_COLLECTION_HREFS.map((href) => `a[href^="${href}"]`).join(', '),
      );
      links.forEach((link) => {
        // Sidebar entries and dashboard/recently-viewed cards each need their
        // own wrapper hidden; a bare document link is hidden directly.
        const card = link.closest<HTMLElement>('.card');
        const target = link.closest<HTMLElement>('.nav__link-wrapper') ?? card ?? link;
        target.style.display = disabled.current ? 'none' : '';
      });
    };

    const load = async () => {
      try {
        const response = await fetch('/api/globals/settings?depth=0', {
          credentials: 'include',
        });
        const settings = (await response.json()) as { postsEnabled?: unknown };
        if (cancelled) return;
        disabled.current = settings?.postsEnabled === false;
      } catch {
        return;
      }
      apply();
    };

    void load();

    // The nav re-renders on navigation, which restores the links it built.
    const observer = new MutationObserver(apply);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
