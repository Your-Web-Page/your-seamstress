/**
 * Admin collection labels from the singular and plural labels in Settings.
 * These are separate from the public section label, which can be an alias such
 * such as Portfolio or Journal.
 *
 * Payload resolves a collection label before an admin request reaches the
 * database, so the current Settings labels are kept in this small process-local
 * cache. It is filled during Payload initialization and refreshed whenever the
 * Settings global changes. Missing or blank labels fall back to the natural
 * collection names.
 */
export type CollectionLabelKey = 'posts' | 'projects' | 'services';

/** CollectionLabels type. */
export type CollectionLabels = {
  plural: string | (() => string);
  singular: string | (() => string);
};

/** ResolvedLabels type. */
type ResolvedLabels = {
  plural: string;
  singular: string;
};

const NATURAL_LABELS: Record<CollectionLabelKey, ResolvedLabels> = {
  posts: { plural: 'Posts', singular: 'Post' },
  projects: { plural: 'Projects', singular: 'Project' },
  services: { plural: 'Services', singular: 'Service' },
};

const SECTION_BY_COLLECTION: Record<
  CollectionLabelKey,
  'projects' | 'posts' | 'services'
> = {
  posts: 'posts',
  projects: 'projects',
  services: 'services',
};

const currentLabels: Record<CollectionLabelKey, ResolvedLabels> = {
  posts: { ...NATURAL_LABELS.posts },
  projects: { ...NATURAL_LABELS.projects },
  services: { ...NATURAL_LABELS.services },
};

/** Read one collection label from Settings without requiring a valid route. */
function configuredLabel(
  settings: unknown,
  section: string,
  field: 'singularLabel' | 'pluralLabel',
): string {
  const routes = (settings as { contentRoutes?: Record<string, unknown> } | null)
    ?.contentRoutes;
  const route = routes?.[section];
  if (!route || typeof route !== 'object') return '';
  const label = (route as Record<string, unknown>)[field];
  return typeof label === 'string' ? label.trim() : '';
}

/**
 * Copy the Settings labels into the cache used by the collection configs.
 * Called once at startup and again after the Settings global is saved.
 */
export function syncCollectionLabels(settings: unknown): void {
  for (const key of Object.keys(NATURAL_LABELS) as CollectionLabelKey[]) {
    const section = SECTION_BY_COLLECTION[key];
    currentLabels[key] = {
      plural: configuredLabel(settings, section, 'pluralLabel') || NATURAL_LABELS[key].plural,
      singular: configuredLabel(settings, section, 'singularLabel') || NATURAL_LABELS[key].singular,
    };
  }
}

/** The labels Payload should use for one content collection. Both labels are
 * resolved when Payload builds its admin config, after startup or a save. */
export function collectionLabels(key: CollectionLabelKey): CollectionLabels {
  return {
    plural: () => currentLabels[key].plural,
    singular: () => currentLabels[key].singular,
  };
}
