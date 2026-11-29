'use client';

/** Module for HTML renderer (payload/components/admin/HtmlRenderer.tsx). */

import { useFormFields } from '@payloadcms/ui';
import { useCallback, useEffect, useRef, useState } from 'react';

/** HtmlRendererProps type. */
type HtmlRendererProps = {
  /**
   * The form-field path of the HTML string to preview.
   * When omitted the component derives it from the UI field's own path by
   * replacing the last path segment with `siblingField`.
   */
  htmlPath?: string;
  /**
   * The field *name* (last segment) of the HTML sibling when `htmlPath` is
   * not provided.  Defaults to "htmlMessage".
   */
  siblingField?: string;
  /** Path of the UI field itself – Payload injects this automatically. */
  path?: string;
};

/**
 * Returns the prefix shared by the UI field and its HTML sibling.
 * e.g. "emails.2.htmlRenderer" → "emails.2."
 *      "email.preview"         → "email."
 *      "preview"               → ""
 */
function derivePrefix(uiPath: string): string {
  const lastDot = uiPath.lastIndexOf('.');
  return lastDot === -1 ? '' : `${uiPath.slice(0, lastDot + 1)}`;
}

/** HtmlRenderer. */
export function HtmlRenderer({
  htmlPath: explicitHtmlPath,
  path: uiPath = '',
  siblingField = 'htmlMessage',
}: HtmlRendererProps) {
  const resolvedPath =
    explicitHtmlPath ?? `${derivePrefix(uiPath)}${siblingField}`;

  const html = useFormFields(([fields]) => {
    const raw = fields[resolvedPath]?.value;
    return typeof raw === 'string' ? raw : '';
  });

  const [collapsed, setCollapsed] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const fitHeight = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const body = iframe.contentDocument?.body;
    if (!body) return;
    const height = body.scrollHeight;
    if (height > 0) iframe.style.height = `${height}px`;
  }, []);

  const writeHtml = useCallback(
    (content: string) => {
      const iframe = iframeRef.current;
      if (!iframe) return;
      const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
      if (!doc) return;
      doc.open();
      doc.write(
        content ||
          '<p style="color:var(--theme-elevation-400,#888);font-family:sans-serif;padding:16px">No HTML yet.</p>',
      );
      doc.close();
      fitHeight();
    },
    [fitHeight],
  );

  // Write on every html change or when expanded.
  useEffect(() => {
    if (!collapsed) {
      writeHtml(html);
    }
  }, [collapsed, html, writeHtml]);

  // Auto-fit the iframe to its content.
  useEffect(() => {
    if (collapsed) return;
    const iframe = iframeRef.current;
    if (!iframe) return;

    iframe.addEventListener('load', fitHeight);
    const observer = new ResizeObserver(fitHeight);

    // Observe the iframe itself so we re-fit when the column resizes.
    observer.observe(iframe);

    return () => {
      iframe.removeEventListener('load', fitHeight);
      observer.disconnect();
    };
  }, [collapsed, fitHeight]);

  if (!html) return null;

  return (
    <div
      style={{
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: '4px',
        marginBlock: '8px',
        overflow: 'hidden',
        width: '100%',
      }}
    >
      <button
        aria-expanded={!collapsed}
        onClick={() => setCollapsed((prev) => !prev)}
        style={{
          alignItems: 'center',
          background: 'var(--theme-elevation-50)',
          border: 'none',
          borderBottom: collapsed ? 'none' : '1px solid var(--theme-elevation-150)',
          color: 'var(--theme-elevation-500)',
          cursor: 'pointer',
          display: 'flex',
          fontSize: '11px',
          fontWeight: 600,
          justifyContent: 'space-between',
          letterSpacing: '0.05em',
          padding: '6px 10px',
          textTransform: 'uppercase',
          width: '100%',
        }}
        type="button"
      >
        <span>Preview</span>
        <span style={{ fontSize: '10px', opacity: 0.8 }}>
          {collapsed ? 'Show ▸' : 'Hide ▾'}
        </span>
      </button>
      {!collapsed ? (
        <iframe
          aria-hidden="true"
          ref={iframeRef}
          sandbox="allow-same-origin"
          style={{
            border: 'none',
            display: 'block',
            minHeight: '120px',
            pointerEvents: 'none',
            userSelect: 'none',
            width: '100%',
          }}
          tabIndex={-1}
          title="HTML preview"
        />
      ) : null}
    </div>
  );
}

/**
 * EmailTemplateRenderer – preset for the Social global's subscriber email
 * template field (path: `email.template`).
 */
export function EmailTemplateRenderer({ path }: { path?: string }) {
  return (
    <HtmlRenderer
      path={path}
      siblingField="template"
    />
  );
}
