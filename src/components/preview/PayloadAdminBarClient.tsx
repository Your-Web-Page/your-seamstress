'use client';

/**
 * Client-side floating Payload CMS toolbar for authenticated editors to
 * inspect draft/published status, toggle preview mode, and jump to edit screens.
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { toPublicPath } from '@your-web-page/yourweb-core/lib/preview/preview-paths';
import { Eye, EyeOff, LayoutDashboard, Loader2, Lock, Pencil, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

/** Props for the `PayloadAdminBarClient` component. */
interface PayloadAdminBarClientProps {
  adminUrl: string;
  draftEnabled: boolean;
  previewHref: string;
}

/** ResolvedDoc interface. */
interface ResolvedDoc {
  collection: string | null;
  id: string | null;
  title: string | null;
  editUrl: string | null;
}

/** formatCollectionLabel. */
function formatCollectionLabel(collection: string | null): string {
  switch (collection) {
    case 'pages':
      return 'Page';
    case 'services':
      return 'Service';
    case 'projects':
      return 'Project';
    case 'posts':
      return 'Posts';
    case 'faqs':
      return 'FAQ';
    case 'testimonials':
      return 'Testimonial';
    default:
      return 'Document';
  }
}

/** Client-side floating admin bar for authenticated editors to toggle preview or jump to Payload edit screens. */
export function PayloadAdminBarClient({
  adminUrl,
  draftEnabled,
  previewHref,
}: PayloadAdminBarClientProps) {
  const pathname = usePathname() || '/';
  // /preview/<path> is a draft view of /<path>; resolve the public document.
  const publicPath = toPublicPath(pathname);
  const [resolvedState, setResolvedState] = useState<{
    path: string;
    doc: ResolvedDoc | null;
  }>({
    path: '',
    doc: null,
  });

  useEffect(() => {
    let isCancelled = false;
    const controller = new AbortController();

    fetch(`/api/core/admin/resolve-document?path=${encodeURIComponent(publicPath)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isCancelled) {
          setResolvedState({
            path: publicPath,
            doc: data && data.editUrl ? data : null,
          });
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setResolvedState({
            path: publicPath,
            doc: null,
          });
        }
      });

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [publicPath]);

  const isLoading = resolvedState.path !== publicPath;
  const docInfo = resolvedState.path === publicPath ? resolvedState.doc : null;

  // The site's live-editing switch, shown only in the draft preview where it
  // changes what the page does. `null` means the setting is still loading.
  const [liveEditEnabled, setLiveEditEnabled] = useState<boolean | null>(null);
  const [savingSwitch, setSavingSwitch] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  useEffect(() => {
    if (!draftEnabled) return;
    let cancelled = false;
    fetch('/api/core/admin/live-editing', { cache: 'no-store', credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || typeof data.enabled !== 'boolean') return;
        setLiveEditEnabled(data.enabled);
      })
      .catch(() => {
        /* The switch stays hidden when the setting cannot be read. */
      });
    return () => {
      cancelled = true;
    };
  }, [draftEnabled]);

  const toggleLiveEdit = () => {
    if (liveEditEnabled === null || savingSwitch) return;
    const next = !liveEditEnabled;
    setLiveEditEnabled(next);
    setSavingSwitch(true);
    setSwitchError(null);
    fetch('/api/core/admin/live-editing', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: next }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Could not save live editing (${res.status}).`);
        return res.json() as Promise<{ enabled?: unknown }>;
      })
      .then((data) => {
        if (typeof data.enabled !== 'boolean') throw new Error('Invalid live-editing response.');
        // The preview renders its click-to-edit runtime from this setting on the
        // server, so a reload is what makes the change take effect immediately.
        setLiveEditEnabled(data.enabled);
        window.location.reload();
      })
      .catch((cause: unknown) => {
        setLiveEditEnabled(next ? false : true);
        setSavingSwitch(false);
        setSwitchError(cause instanceof Error ? cause.message : 'Could not save live editing.');
      });
  };

  const exitPreviewHref = `/api/core/draft/disable?path=${encodeURIComponent(publicPath)}`;
  const controlLabel = 'font-mono uppercase tracking-wider';

  return (
    <aside
      aria-label="Payload CMS toolbar"
      className="relative z-40 border-b border-border bg-card/95 text-foreground backdrop-blur-md transition-colors"
    >
      <div className="mx-auto flex min-h-11 w-full max-w-[1360px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-1.5 sm:px-6 lg:px-11">
        {/* Left Side: Brand badge, Status indicator, Current target */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <Button asChild variant="outline" size="xs" className={controlLabel}>
            <Link href={`${adminUrl}/admin`}>
              <LayoutDashboard aria-hidden="true" className="size-3.5 text-primary-strong" />
              <span>Admin</span>
            </Link>
          </Button>

          <span aria-live="polite" className="inline-flex items-center gap-1.5">
            {draftEnabled ? (
              <Badge
                variant="outline"
                className="gap-1.5 rounded-[var(--radius)] border-primary/40 bg-primary/10 text-primary-strong"
              >
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                Draft Preview
              </Badge>
            ) : (
              <Badge variant="secondary" className="gap-1.5 rounded-[var(--radius)] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-muted-foreground/60" aria-hidden="true" />
                Published
              </Badge>
            )}
          </span>

          {docInfo?.title ? (
            <span className="hidden md:inline-flex items-center gap-1.5 border-l border-border pl-3 font-mono text-label text-muted-foreground">
              <span className="truncate max-w-[180px] font-semibold text-foreground">
                {docInfo.title}
              </span>
              <span className="text-label uppercase opacity-60">
                ({formatCollectionLabel(docInfo.collection)})
              </span>
            </span>
          ) : null}
        </div>

        {/* Right Side: Edit current page button, Preview toggle, New page */}
        <div className="flex flex-wrap items-center gap-2">
          {draftEnabled && liveEditEnabled !== null ? (
            <Button
              type="button"
              variant={liveEditEnabled ? 'outline' : 'secondary'}
              size="xs"
              aria-pressed={liveEditEnabled}
              disabled={savingSwitch}
              onClick={toggleLiveEdit}
              title={
                switchError ??
                (liveEditEnabled
                  ? 'Turn off click-to-edit for this preview'
                  : 'Turn on click-to-edit for this preview')
              }
              className={`${controlLabel} ${liveEditEnabled ? '' : 'text-muted-foreground'}`}
            >
              {liveEditEnabled ? (
                <Pencil aria-hidden="true" className="size-3" />
              ) : (
                <Lock aria-hidden="true" className="size-3" />
              )}
              <span>{liveEditEnabled ? 'Live edit on' : 'Live edit off'}</span>
            </Button>
          ) : null}

          {isLoading ? (
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled
              className={`${controlLabel} text-muted-foreground`}
            >
              <Loader2 className="size-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              <span>Locating...</span>
            </Button>
          ) : docInfo?.editUrl ? (
            <Button asChild size="xs" className={controlLabel}>
              <a
                href={`${adminUrl}${docInfo.editUrl}`}
                target="_blank"
                rel="noreferrer"
              >
                <Pencil aria-hidden="true" className="size-3.5" />
                <span>Edit {formatCollectionLabel(docInfo.collection)}</span>
              </a>
            </Button>
          ) : (
            <Button asChild variant="outline" size="xs" className={`${controlLabel} text-muted-foreground`}>
              <a
                href={`${adminUrl}/admin/collections/pages`}
                target="_blank"
                rel="noreferrer"
              >
                <Pencil aria-hidden="true" className="size-3.5" />
                <span>Edit in Admin</span>
              </a>
            </Button>
          )}

          <Button asChild variant="outline" size="xs" className={controlLabel}>
            <a href={draftEnabled ? exitPreviewHref : previewHref}>
              {draftEnabled ? (
                <>
                  <EyeOff aria-hidden="true" className="size-3.5 text-primary-strong" />
                  <span>Exit</span>
                </>
              ) : (
                <>
                  <Eye aria-hidden="true" className="size-3.5" />
                  <span>Preview</span>
                </>
              )}
            </a>
          </Button>

          <Button asChild variant="outline" size="xs" className={controlLabel} title="Create a new page">
            <Link href={`${adminUrl}/admin/collections/pages/create`}>
              <Plus aria-hidden="true" className="size-3.5" />
              <span className="hidden sm:inline">New page</span>
            </Link>
          </Button>
        </div>
      </div>
    </aside>
  );
}
