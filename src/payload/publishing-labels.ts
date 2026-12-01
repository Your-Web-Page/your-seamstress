/**
 * Admin names for the generated publishing pages.
 *
 * Every section can be renamed in Settings (Projects is From the Shop, Posts is
 * Threads here), and every admin entry follows that alias. The generated
 * publishing page is labelled with a function for the same reason: Payload
 * reads the current alias instead of the natural Projects/Posts name.
 */
import type { GlobalConfig } from 'payload';
import {
  sectionLabel,
  type CollectionLabelKey,
} from '@your-web-page/yourweb-core/lib/site/collection-labels';

/** Collections whose publishing page core generates; only those have globals. */
const SECTION_KEYS: readonly CollectionLabelKey[] = ['posts', 'projects'];

/** The section a `publishing-<collection>` global belongs to, if any. */
function sectionForPublishingGlobal(slug: string): CollectionLabelKey | null {
  const key = /^publishing-(.+)$/.exec(slug)?.[1] as CollectionLabelKey | undefined;
  return key && (SECTION_KEYS as readonly string[]).includes(key) ? key : null;
}

/** Name each publishing page after its section alias in Settings. */
export function withPublishingLabels(globals: GlobalConfig[]): GlobalConfig[] {
  return globals.map((global) => {
    const section = sectionForPublishingGlobal(global.slug);
    return section
      ? {
          ...global,
          label: () => `${sectionLabel(section)} publishing`,
          // A single Publishing group keeps "Threads publishing" from sitting
          // under a "Posts" heading; the item itself carries the alias.
          admin: { ...global.admin, group: 'Publishing' },
        }
      : global;
  });
}
