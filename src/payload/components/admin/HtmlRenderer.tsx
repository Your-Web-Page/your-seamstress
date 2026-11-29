'use client';

/** Module for HTML renderer (payload/components/admin/HtmlRenderer.tsx). */

import { useFormFields } from '@payloadcms/ui';
import { useCallback, useEffect, useRef } from 'react';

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

  const iframeRef = useRef<HTMLIFrameElement>(null);

  const writeHtml = useCallback((content: string) => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!doc) return;
    doc.open();
    doc.write(content || '<p style="color:var(--theme-elevation-400,#888);font-family:sans-serif;padding:16px">No HTML yet.</p>');
    doc.close();
  }, []);

  // Keep a ref so the resize observer can read the latest html without being
  // recreated every time html changes.
  const htmlRef = useRef(html);
  htmlRef.current = html;

  // Write on every html change.
  useEffect(() => {
    writeHtml(html);
  }, [html, writeHtml]);

  // Auto-fit the iframe to its content.
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    function fitHeight() {
      if (!iframe) return;
      const body = iframe.contentDocument?.body;
      if (!body) return;
      const height = body.scrollHeight;
      if (height > 0) iframe.style.height = `${height}px`;
    }

    iframe.addEventListener('load', fitHeight);
    const observer = new ResizeObserver(fitHeight);

    // Observe the iframe itself so we re-fit when the column resizes.
    observer.observe(iframe);

    return () => {
      iframe.removeEventListener('load', fitHeight);
      observer.disconnect();
    };
  }, []);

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
      <div
        style={{
          background: 'var(--theme-elevation-50)',
          borderBottom: '1px solid var(--theme-elevation-150)',
          fontSize: '11px',
          fontWeight: 600,
          letterSpacing: '0.05em',
          padding: '6px 10px',
          textTransform: 'uppercase',
          color: 'var(--theme-elevation-500)',
        }}
      >
        Preview
      </div>
      <iframe
        ref={iframeRef}
        sandbox="allow-same-origin"
        style={{
          border: 'none',
          display: 'block',
          minHeight: '120px',
          width: '100%',
        }}
        title="HTML preview"
      />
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
