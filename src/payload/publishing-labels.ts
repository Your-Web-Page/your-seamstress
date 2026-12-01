/**
 * Admin names for the generated publishing pages.
 *
 * A section can be renamed in Settings (Projects is From the Shop here), and
 * every admin entry follows that alias except the generated publishing page.
 * Its label is a function so Payload reads the current alias, the same way the
 * section page and taxonomy labels do.
 */
import type { GlobalConfig } from 'payload';
import { sectionLabel } from '@your-web-page/yourweb-core/lib/site/collection-labels';

/** Name the Projects publishing page after the section alias in Settings. */
export function withPublishingLabels(globals: GlobalConfig[]): GlobalConfig[] {
  return globals.map((global) =>
    global.slug === 'publishing-projects'
      ? { ...global, label: () => `${sectionLabel('projects')} publishing` }
      : global,
  );
}
