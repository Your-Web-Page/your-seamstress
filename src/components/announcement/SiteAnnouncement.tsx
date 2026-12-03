/** Server gate for the editor-managed announcement bar in Settings. */
import { AnnouncementBar } from '@/components/announcement/AnnouncementBar';
import {
  resolveLink,
} from '@your-web-page/yourweb-core/lib/routing/links';
import type { ContentRoutes } from '@your-web-page/yourweb-core/lib/routing/content-routes';

interface SiteAnnouncementProps {
  settings: any;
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

/** Whether the announcement's optional schedule includes this instant. */
export function announcementIsLive(
  announcement: { startAt?: unknown; endAt?: unknown },
  now = Date.now(),
): boolean {
  const start = announcement.startAt ? Date.parse(String(announcement.startAt)) : Number.NaN;
  const end = announcement.endAt ? Date.parse(String(announcement.endAt)) : Number.NaN;
  if (!Number.isNaN(start) && start > now) return false;
  if (!Number.isNaN(end) && end < now) return false;
  return true;
}

/** Render the announcement only while it is enabled and inside its schedule. */
export function SiteAnnouncement({ settings, routes }: SiteAnnouncementProps) {
  const announcement = settings?.announcement;
  const message = typeof announcement?.message === 'string' ? announcement.message.trim() : '';

  if (!announcement?.enabled || !message) return null;

  if (!announcementIsLive(announcement)) return null;

  const link = resolveLink(announcement.link, '', routes);

  return (
    <AnnouncementBar
      dismissible={announcement.dismissible !== false}
      dismissKey={dismissFingerprint(message, String(announcement.startAt ?? ''))}
      href={link?.href}
      linkLabel={link?.label}
      message={message}
      newTab={link?.newTab}
      tone={announcement.tone}
    />
  );
}