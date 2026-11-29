/**
 * Process-local copy of the content section switches from Settings.
 *
 * Payload resolves collection config (labels, admin visibility, access) before
 * a request reaches the database, so the switches are read synchronously here.
 * The value is filled during Payload initialization and refreshed whenever the
 * Settings global changes. Missing values mean the section is on.
 */

let postsEnabled = true;

/** Read the Posts switch from a Settings document. */
export function postsSectionEnabledFrom(settings: unknown): boolean {
  return (settings as { postsEnabled?: unknown } | null)?.postsEnabled !== false;
}

/** Copy the Settings switches into the process cache. */
export function syncSectionFlags(settings: unknown): void {
  postsEnabled = postsSectionEnabledFrom(settings);
}

/** Whether the Posts section is currently enabled. */
export function isPostsSectionEnabled(): boolean {
  return postsEnabled;
}
