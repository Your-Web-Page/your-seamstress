/**
 * Runs once when the Next.js server boots. This guarantees Payload is
 * initialized — and its jobs autoRun cron is started — even when the first
 * requests are served from prerendered caches and never touch the CMS.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  const [{ getPayload }, { default: config }] = await Promise.all([
    import('payload'),
    import('./payload.config'),
  ]);

  const payload = await getPayload({ config, cron: true });

  // One-time data fix for newsletters that still store a category name from
  // the old select field. Idempotent, so it is safe on every boot.
  try {
    const { migrateLegacyNewsletterCategories } = await import('./lib/migrations/newsletterCategories');
    const migrated = await migrateLegacyNewsletterCategories(payload);
    if (migrated) {
      console.log(`[migration] linked newsletter categories on ${migrated} document(s)`);
    }
  } catch (error) {
    console.error('[migration] newsletter category migration failed:', error);
  }
}
