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

/** Sections that have a publishing page, matching the core publishing groups. */
const SECTION_KEYS: readonly CollectionLabelKey[] = [
  'posts',
  'projects',
  'services',
  'testimonials',
  'faqs',
];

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
      ? { ...global, label: () => `${sectionLabel(section)} publishing` }
      : global;
  });
}
