/**
 * Runs once when the Next.js server boots. This guarantees Payload is
 * initialized - and its jobs autoRun cron is started - even when the first
 * requests are served from prerendered caches and never touch the CMS.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  // Import the config for its registration side effect, then initialize
  // through the same shared promise the pages use. Calling getPayload here
  // with a second config object registers every Mongoose model again.
  await import('@/payload.config');
  const { getPayloadClient } = await import('@your-web-page/yourweb-core/lib/cms/client');
  await getPayloadClient();
}
