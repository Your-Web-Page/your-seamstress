'use client';

/**
 * Click-to-edit for the site's draft preview.
 *
 * Inside the admin's live-preview iframe the core runtime talks to the admin
 * bridge. Opened as its own page, there is no parent admin, so the same click
 * opens the document's admin editor in a compact popup iframe here instead of
 * silently doing nothing.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  isVisualEditingMessage,
  VisualEditing,
  VISUAL_EDITING_SOURCE,
  type VisualEditingSelection,
} from '@your-web-page/yourweb-core/visual-editor';
import { usePreviewSelection } from './preview-selection';

/** The admin edit screens this site can host in the preview overlay. */
interface PreviewEditingProps {
  /** Admin edit URL for the document shown on this preview page. */
  adminUrl?: string;
  /** Human title shown in the overlay header. */
  documentTitle?: string;
  /** Admin-controlled switch for click-to-edit. */
  enabled?: boolean;
}

/** Build the admin URL that opens one block or field in the embedded editor. */
function editorUrl(adminUrl: string, selection: VisualEditingSelection): string {
  const params = new URLSearchParams({
    visualEditField: selection.field,
    visualEditIndex: String(selection.index),
    visualEditType: selection.blockType,
  });
  if (selection.fieldName) params.set('visualEditName', selection.fieldName);
  return `${adminUrl}?${params.toString()}`;
}

/** Render the preview runtime and, when standalone, a compact admin editor. */
export function PreviewEditing({ adminUrl, documentTitle, enabled = true }: PreviewEditingProps) {
  const [selection, setSelection] = useState<VisualEditingSelection | null>(null);
  const selecting = usePreviewSelection();
  const [loaded, setLoaded] = useState(false);
  const [editorReady, setEditorReady] = useState(false);
  const [editorHeight, setEditorHeight] = useState<number | null>(null);
  const [editorFailed, setEditorFailed] = useState(false);
  const [closeStalled, setCloseStalled] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closeStalledTimerRef = useRef<number | null>(null);
  const editorDirtyRef = useRef(false);

  const close = useCallback(() => {
    if (closeStalledTimerRef.current) {
      window.clearTimeout(closeStalledTimerRef.current);
      closeStalledTimerRef.current = null;
    }
    setCloseStalled(false);
    setSelection(null);
    setLoaded(false);
    setEditorReady(false);
    setEditorHeight(null);
    setEditorFailed(false);
    editorDirtyRef.current = false;
  }, []);

  const requestClose = useCallback(() => {
    if (editorReady) {
      iframeRef.current?.contentWindow?.postMessage(
        { source: VISUAL_EDITING_SOURCE, type: 'close-request' },
        window.location.origin,
      );
      if (closeStalledTimerRef.current) window.clearTimeout(closeStalledTimerRef.current);
      closeStalledTimerRef.current = window.setTimeout(() => setCloseStalled(true), 15_000);
      return;
    }
    close();
  }, [close, editorReady]);

  // The admin editor posts `saved` after a successful save and `closed` when it
  // is dismissed, so this page can refetch and reveal the change. A full load
  // is deliberate: the editor is an iframe on this page, and a router refresh
  // of the parent did not reliably repaint the server-rendered blocks.
  const reloadPage = useCallback(() => {
    window.location.reload();
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (!isVisualEditingMessage(event.data)) return;
      const message = event.data as { type?: string; source?: string };
      if (message.source !== VISUAL_EDITING_SOURCE) return;
      if (message.type === 'saved') {
        // Refresh underneath while the editor shows "Saved draft"; the editor
        // sends `closed` after its status has painted or after the publish
        // decision. Do not time this out, or a close-time publish prompt would
        // disappear before it can be answered.
        if (closeStalledTimerRef.current) {
          window.clearTimeout(closeStalledTimerRef.current);
          closeStalledTimerRef.current = null;
        }
        setCloseStalled(false);
        reloadPage();
      }
      if (message.type === 'refresh') {
        // Escape closes the editor with a draft save, so the page has to show
        // what was just written instead of the version it loaded with.
        setCloseStalled(false);
        reloadPage();
      }
      if (message.type === 'refresh') {
        // Escape or the top-right close saves a draft; reload so the page
        // shows what was just written instead of the version it loaded with.
        setCloseStalled(false);
        reloadPage();
      }
      if (message.type === 'editor-size') {
        const height = Number((message as { height?: unknown }).height);
        if (Number.isFinite(height) && height > 0) {
          setEditorHeight(
            Math.max(220, Math.min(Math.round(height), Math.round(window.innerHeight * 0.86))),
          );
        }
      }
      if (message.type === 'editor-ready') {
        setEditorReady(true);
        setEditorFailed(false);
      }
      if (message.type === 'dirty') {
        editorDirtyRef.current = Boolean((message as { dirty?: unknown }).dirty);
      }
      if (message.type === 'closed') close();
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [close, reloadPage]);

  // Restore focus to the element that opened the popup when it closes.
  useEffect(() => {
    if (!selection) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    return () => {
      previousFocusRef.current?.focus?.();
    };
  }, [selection]);

  useEffect(() => {
    if (!selection) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      requestClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', handleKey);
    };
  }, [close, requestClose, selection]);

  // A tab close or reload destroys the admin iframe before its save-on-close
  // handshake can finish. Warn only while the form has unsaved changes.
  useEffect(() => {
    if (!selection) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!editorDirtyRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [selection]);

  useEffect(() => () => {
    if (closeStalledTimerRef.current) window.clearTimeout(closeStalledTimerRef.current);
  }, []);

  // A signed-out or broken admin page never sends `editor-ready`; don't leave
  // the editor on a spinner forever.
  useEffect(() => {
    if (!selection || !enabled || !adminUrl || editorReady) return;
    const timer = window.setTimeout(() => setEditorFailed(true), 15_000);
    return () => window.clearTimeout(timer);
  }, [adminUrl, editorReady, enabled, selection]);

  // Keep tabbing within the preview overlay; the nested admin editor traps
  // focus inside its own iframe once it has focus.
  useEffect(() => {
    if (!selection) return;
    const overlay = overlayRef.current;
    if (!overlay) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = [
        ...overlay.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((item) => item.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !overlay.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !overlay.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKey, true);
    return () => document.removeEventListener('keydown', handleKey, true);
  }, [selection]);

  const open = Boolean(enabled && selection && adminUrl);

  return (
    <>
      {enabled && selecting ? (
        <VisualEditing
          enabled
          onStandaloneSelect={(next) => {
            if (adminUrl) setSelection(next);
          }}
        />
      ) : null}

      {open && selection && adminUrl ? createPortal(
        <div
          ref={overlayRef}
          className="fixed inset-0 z-[2147483000] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${documentTitle ?? 'this page'}`}
        >
          {/* The embedded admin owns its own close button, but a stopped or
              unresponsive iframe must never trap the editor open. */}
          <button
            type="button"
            aria-label="Close editor and save draft"
            title="Close editor and save draft"
            className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full border border-white/25 bg-black/55 text-lg leading-none text-white shadow-lg hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5 sm:top-5"
            onClick={requestClose}
          >
            ×
          </button>
          {closeStalled ? (
            <div
              role="alert"
              className="absolute inset-x-3 top-16 z-20 mx-auto flex max-w-lg flex-col gap-3 rounded-lg border border-amber-300/60 bg-amber-950/95 p-4 text-sm text-amber-50 shadow-xl sm:top-20"
            >
              <p className="m-0">
                The editor is still saving. Keep waiting, or close the editor anyway.
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  className="rounded-md border border-white/25 px-3 py-1.5 text-xs font-medium hover:bg-white/10"
                  onClick={() => {
                    setCloseStalled(false);
                    requestClose();
                  }}
                >
                  Keep waiting
                </button>
                <button
                  type="button"
                  className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
                  onClick={close}
                >
                  Close anyway
                </button>
              </div>
            </div>
          ) : null}
          <div
            className="relative flex w-full max-w-[820px] flex-col overflow-hidden rounded-xl border border-border bg-background shadow-2xl"
            style={{
              height: editorHeight ? `${editorHeight}px` : 'min(48vh, 380px)',
              maxHeight: '86vh',
            }}
          >
            <iframe
              ref={iframeRef}
              key={editorUrl(adminUrl, selection)}
              src={editorUrl(adminUrl, selection)}
              title={`Edit ${selection.label ?? selection.blockType}`}
              tabIndex={editorReady ? 0 : -1}
              aria-hidden={!editorReady}
              style={{ opacity: editorReady ? 1 : 0 }}
              className={`h-full w-full border-0 bg-background ${editorReady ? '' : 'pointer-events-none'}`}
              onLoad={(event) => {
                setLoaded(true);
                // The bridge also reports dirtiness, but that message crosses
                // the iframe asynchronously. Mark the first keystroke here so
                // an immediate tab close cannot beat the warning.
                const doc = event.currentTarget.contentDocument;
                if (!doc) return;
                const markDirty = () => {
                  editorDirtyRef.current = true;
                };
                doc.addEventListener('input', markDirty, true);
                doc.addEventListener('change', markDirty, true);
              }}
            />

            {!editorReady ? (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background px-6 text-center"
                aria-live="polite"
                aria-busy={!editorFailed}
              >
                {editorFailed ? (
                  <span className="text-2xl" aria-hidden="true">
                    !
                  </span>
                ) : (
                  <span className="size-8 animate-spin rounded-full border-2 border-muted-foreground/25 border-t-foreground" />
                )}
                <div>
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    Live edit · {documentTitle ?? 'Page'}
                  </p>
                  <p className="mt-1 text-base font-semibold">
                    {selection.label ?? selection.fieldName ?? selection.blockType}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {editorFailed
                      ? 'The admin editor did not open. Check that you are signed in, or open it in a new tab.'
                      : loaded
                        ? 'Preparing the Payload fields…'
                        : 'Opening the editor…'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    className="rounded-md border border-border px-3 py-1.5 text-xs font-medium underline-offset-4 hover:bg-muted"
                    href={editorUrl(adminUrl, selection)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open in admin
                  </a>
                  <button
                    type="button"
                    className="rounded-md bg-foreground px-3 py-1.5 text-xs font-semibold text-background hover:opacity-90"
                    onClick={close}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
