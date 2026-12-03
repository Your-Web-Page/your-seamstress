/** Server gate for the editor-managed announcement bar in Settings. */
import { AnnouncementBar } from '@/components/announcement/AnnouncementBar';
import {
  resolveLink,
  type CmsLink,
} from '@your-web-page/yourweb-core/lib/routing/links';
import type { ContentRoutes } from '@your-web-page/yourweb-core/lib/routing/content-routes';

/** The Settings slice this gate reads; link resolution accepts any CMS link. */
interface SiteAnnouncementSettings {
  announcement?: {
    enabled?: boolean | null;
    message?: string | null;
    tone?: 'info' | 'success' | 'warning' | null;
    startAt?: string | null;
    endAt?: string | null;
    dismissible?: boolean | null;
    link?: unknown;
  } | null;
}

interface SiteAnnouncementProps {
  settings: SiteAnnouncementSettings | null | undefined;
  routes: ContentRoutes;
}

/** A short, stable key so a changed message or start time shows the bar again. */
function dismissFingerprint(message: string, startAt: string): string {
  let hash = 5381;
  for (const character of `${message}\n${startAt}`) {
    hash = (hash * 33) ^ character.charCodeAt(0);
  }
  return (hash >>> 0).toString(36);
}

/** Render the announcement and let the browser apply its schedule. */
export function SiteAnnouncement({ settings, routes }: SiteAnnouncementProps) {
  const announcement = settings?.announcement;
  const message = typeof announcement?.message === 'string' ? announcement.message.trim() : '';

  if (!announcement?.enabled || !message) return null;

  // Generated Payload relation values are broader than the routing view model;
  // resolveLink reads only the fields it needs from the stored link.
  const link = resolveLink(announcement.link as CmsLink | null | undefined, '', routes);

  return (
    <AnnouncementBar
      dismissible={announcement.dismissible !== false}
      dismissKey={dismissFingerprint(message, String(announcement.startAt ?? ''))}
      href={link?.href}
      endAt={announcement.endAt}
      linkLabel={link?.label}
      message={message}
      newTab={link?.newTab}
      startAt={announcement.startAt}
      tone={announcement.tone}
    />
  );
}