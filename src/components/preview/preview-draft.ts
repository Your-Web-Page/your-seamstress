/**
 * Keeps this tab's draft preview alive without Next's draft-mode cookie.
 *
 * The preview served published content because the request reached the route
 * without draft mode enabled, and the route then redirected to the public page.
 * A draft preview always lives under `/preview`, so the client keeps the tab
 * there: a public page opened from a preview replaces itself with the preview
 * route before it renders, and only the tab's first navigation is guarded so a
 * later deliberate move is never undone.
 */
'use client';

import { useEffect } from 'react';
import { isPreviewPath, PREVIEW_PATH } from '@your-web-page/yourweb-core/lib/preview/preview-paths';

/** The browser pieces the guard reads. */
interface PreviewGuardBrowser {
  location: { pathname: string; search: string; hash: string; replace: (url: string) => void };
  history: { state: unknown };
  document: { referrer: string };
}

/** One mounted page's guard; `check()` reports and performs a bounce. */
export interface PreviewDraftGuard {
  check: () => boolean;
  /** Mark the tab's first navigation as handled. */
  spend: () => void;
}

/** `/preview` for the site root, `/preview/<path>` for a public path. */
function previewPathFor(pathname: string): string {
  return pathname === '/' ? PREVIEW_PATH : `${PREVIEW_PATH}${pathname}`;
}

/** `location.state.idx` that Next writes on a history entry; 0 is the first. */
function isFirstHistoryEntry(history: { state: unknown }): boolean {
  return (history.state as { idx?: unknown } | null)?.idx === 0;
}

/**
 * Build the guard for one browser. Only the first navigation of a tab that
 * came from a preview page is guarded; anything afterwards is deliberate.
 */
export function createPreviewDraftGuard(browser: PreviewGuardBrowser): PreviewDraftGuard {
  let pending = true;
  const check = (): boolean => {
    if (!pending) return false;
    const { pathname, search, hash, replace } = browser.location;
    if (pathname.startsWith('/api') || pathname.startsWith('/admin')) return false;
    if (isPreviewPath(pathname) || !isFirstHistoryEntry(browser.history)) return false;
    let referrer: URL | null = null;
    try {
      referrer = browser.document.referrer ? new URL(browser.document.referrer) : null;
    } catch {
      // An unreadable referrer is not a preview.
    }
    if (!referrer || !isPreviewPath(referrer.pathname)) return false;
    replace(`${previewPathFor(pathname)}${search}${hash}`);
    return true;
  };
  return {
    check,
    spend: () => {
      pending = false;
    },
  };
}

/** Guard the current page, once, after it has mounted. */
export function usePreviewDraftGuard(): void {
  useEffect(() => {
    // Read through functions so a test can replace the globals it depends on.
    if (typeof window === 'undefined') return;
    const guard = createPreviewDraftGuard({
      location: {
        pathname: window.location.pathname,
        search: window.location.search,
        hash: window.location.hash,
        replace: (url) => window.location.replace(url),
      },
      history: { state: window.history.state },
      document: { referrer: document.referrer },
    });
    guard.check();
    guard.spend();
  }, []);
}

/**
 * The inline guard for the public layout. It runs as the page's first script,
 * so a public page opened from a preview goes back to its preview route before
 * this page's data is used.
 */
export const PREVIEW_DRAFT_GUARD = `(function(){try{
var path=window.location.pathname;
var raw=document.referrer;
var first=!window.history.state||window.history.state.idx===0;
if(!path||!first||!raw)return;
if(path.indexOf('/api')===0||path.indexOf('/admin')===0)return;
if(path==='/preview'||path.indexOf('/preview/')===0)return;
var r=new URL(raw);
if(r.origin!==window.location.origin)return;
var rp=r.pathname;
if(!(rp==='/preview'||rp.indexOf('/preview/')===0))return;
window.location.replace((path==='/'?'/preview':'/preview'+path)+window.location.search+window.location.hash);
}catch(e){}})();`;
