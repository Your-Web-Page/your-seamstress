'use client';

/**
 * Keeps a preview tab on the preview route. Mounted in both the preview and the
 * public layouts; it does nothing unless the tab left `/preview` during a
 * preview session.
 */
import { usePreviewDraftGuard } from './preview-draft';

/** Client half of the preview route guard. */
export function PreviewDraftGuard(): null {
  usePreviewDraftGuard();
  return null;
}
