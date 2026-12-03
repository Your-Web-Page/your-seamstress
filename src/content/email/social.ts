/**
 * Branded wrapper for social-publishing email.
 *
 * Core resolves document tokens and appends the CASL footer before calling this
 * function. It receives only safe, already-rendered body rows, so it adds the
 * same masthead, card and footer used by the form notifications.
 */
import { COMPANY } from '@/content/seed/company';
import { getSocialLinks } from '@your-web-page/yourweb-core/lib/site/social-links';
import {
  emailDocument,
  emailFooter,
  emailHeader,
  emailSocialLinks,
} from './layout';

/** Escape text placed in the document head and hidden preheader. */
function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const socialHtml = emailSocialLinks(getSocialLinks(COMPANY.social));

/** Wrap a generated social email body in the site's branded shell. */
export function socialEmailDocument(args: {
  title: string;
  preheader: string;
  body: string;
  groupLabel: string;
  url: string;
  imageUrl?: string;
}): string {
  return emailDocument({
    title: escapeHtml(args.title),
    preheader: escapeHtml(args.preheader),
    content: `${emailHeader({ brand: COMPANY.brand, href: COMPANY.url })}
      ${args.body}
      ${emailFooter({
        brand: COMPANY.brand,
        location: COMPANY.location.summary,
        socialHtml,
        note: `You are receiving this because you asked to hear from ${COMPANY.brand}. ${COMPANY.mapAddress}.`,
      })}`,
  });
}
