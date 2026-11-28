import type { Payload } from 'payload';
import type { Newsletter, Setting } from '@/payload-types';
import { resolveSocialLinks } from '@/data/company';
import {
  EMAIL_THEME,
  emailButton,
  emailDocument,
  emailFooter,
  emailHeader,
  emailLabel,
} from '@/lib/email/layout';
import { cleanEmailHtml, cleanEmailText } from '@/lib/email/text';
import { lexicalToPlainText } from '@/lib/lexical/text';
import { escapeHtml, safeUrl } from './html';
import { renderNewsletterContent } from './content';

type CreateNewsletterEmailArgs = {
  base: string;
  newsletter: Newsletter;
  payload: Payload;
  settings: Setting;
};

type NewsletterEmailParts = {
  articleUrl: string;
  base: string;
  brand: string;
  contentHtml: string;
  excerpt: string;
  hero: string;
  location: string;
  publishDate: string;
  socialHtml: string;
  title: string;
};

export class NewsletterEmail {
  private constructor(private readonly parts: NewsletterEmailParts) {}

  static async create({
    base,
    newsletter,
    payload,
    settings,
  }: CreateNewsletterEmailArgs): Promise<NewsletterEmail> {
    const articleUrl = `${base}/threads/${encodeURIComponent(newsletter.slug)}`;
    const contentHtml = cleanEmailHtml(
      await renderNewsletterContent({
        articleUrl,
        base,
        newsletter,
        payload,
      }),
    );
    const socialLinks = resolveSocialLinks(settings.social);
    const socialHtml = socialLinks
      .map(
        ({ label, href }, index) =>
          `${index ? `<span style="color:${EMAIL_THEME.muted};"> &middot; </span>` : ''}<a href="${escapeHtml(href)}" style="color:${EMAIL_THEME.primaryStrong};text-decoration:underline;">${escapeHtml(label)}</a>`,
      )
      .join('');
    const hero =
      typeof newsletter.image === 'object' && newsletter.image?.url
        ? `<img src="${escapeHtml(safeUrl(newsletter.image.url, base))}" alt="${escapeHtml(newsletter.image.alt || cleanEmailText(newsletter.title))}" width="604" style="display:block;width:100%;max-width:604px;height:auto;border:0;border-radius:26px;" />`
        : '';

    return new NewsletterEmail({
      articleUrl,
      base,
      brand: escapeHtml(settings.brand),
      contentHtml,
      excerpt: escapeHtml(cleanEmailText(lexicalToPlainText(newsletter.excerpt))),
      hero,
      location: escapeHtml(cleanEmailText(settings.location?.summary || '')),
      publishDate: escapeHtml(cleanEmailText(newsletter.publishDate)),
      socialHtml,
      title: escapeHtml(cleanEmailText(newsletter.title)),
    });
  }

  render(unsubscribeUrl: string): string {
    const {
      articleUrl,
      base,
      brand,
      contentHtml,
      excerpt,
      hero,
      location,
      publishDate,
      socialHtml,
      title,
    } = this.parts;
    const dateLabel = publishDate ? ` / ${publishDate}` : '';

    return emailDocument({
      title,
      preheader: excerpt,
      content: `${emailHeader({ brand, href: escapeHtml(base) })}
      <tr><td class="email-tight" style="padding:36px 8px 0;">
        ${emailLabel(`Threads${dateLabel}`)}
        <h1 class="email-title" style="margin:0 0 18px;color:${EMAIL_THEME.primaryStrong};font-family:${EMAIL_THEME.serif};font-size:42px;font-weight:400;letter-spacing:-0.025em;line-height:1.08;">${title}</h1>
        <p style="margin:0;color:${EMAIL_THEME.body};font-family:${EMAIL_THEME.sans};font-size:17px;line-height:1.7;">${excerpt}</p>
      </td></tr>
      ${hero ? `<tr><td class="email-tight" style="padding:28px 8px 0;">${hero}</td></tr>` : ''}
      <tr><td class="email-tight" style="padding:30px 8px 0;color:${EMAIL_THEME.body};font-family:${EMAIL_THEME.sans};font-size:16px;line-height:1.75;">${contentHtml}${emailButton(escapeHtml(articleUrl), 'Read the full issue')}</td></tr>
      ${emailFooter({
        brand,
        location,
        socialHtml,
        unsubscribeUrl: escapeHtml(unsubscribeUrl),
        note: 'You are receiving this because you subscribed to Threads.',
      })}`,
    });
  }
}
