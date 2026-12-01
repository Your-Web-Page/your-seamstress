'use client';

import type { DefaultCellComponentProps } from 'payload';

/**
 * Site-owned admin cell for the Lookbook list view.
 *
 * Its only job is to prove the import map resolves a component that lives in
 * this project rather than in @your-web-page/yourweb-core.
 */
export function LookbookTitleCell({ cellData }: DefaultCellComponentProps) {
  const title = typeof cellData === 'string' ? cellData.trim() : '';

  return (
    <span style={{ fontWeight: 700, letterSpacing: '0.01em' }}>
      {title || 'Untitled piece'}
    </span>
  );
}
