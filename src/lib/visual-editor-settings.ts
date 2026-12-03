import { getPayloadClient } from '@your-web-page/yourweb-core/lib/cms/client';

/**
 * Read the admin's live-editing switch.
 *
 * A missing global, or a failed read during a deploy, keeps the previous
 * enabled behaviour so previews do not lose editing because of a transient
 * database error.
 */
export async function isVisualEditingEnabled(): Promise<boolean> {
  try {
    const payload = await getPayloadClient();
    const settings = await payload.findGlobal({
      slug: 'visual-editor',
      depth: 0,
      overrideAccess: true,
    });
    return (settings as { enabled?: boolean } | null)?.enabled !== false;
  } catch {
    return true;
  }
}

