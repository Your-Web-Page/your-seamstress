import type { Payload } from 'payload';
import type { Newsletter, Setting } from '@/payload-types';
import { resolveSocialLinks } from '@/data/company';
import {
  emailButton,
  emailDocument,
  emailFooter,
  emailHeader,
  emailLabel,
  emailSocialLinks,
} from '@/lib/email/layout';
import { cleanEmailHtml, cleanEmailText } from '@/lib/email/text';
import { lexicalToPlainText } from '@/lib/lexical/text';
import { escapeHtml, safeUrl } from './html';
import { renderNewsletterContent } from './content';
import { renderSubscriberEmailHtml } from './template';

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
  template: string;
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
    const socialHtml = emailSocialLinks(
      socialLinks.map(({ label, href }) => ({ label: escapeHtml(label), href: escapeHtml(href) })),
    );
    const hero =
      typeof newsletter.image === 'object' && newsletter.image?.url
        ? `<img src="${escapeHtml(safeUrl(newsletter.image.url, base))}" alt="${escapeHtml(newsletter.image.alt || cleanEmailText(newsletter.title))}" width="640" style="display:block;width:100%;max-width:640px;height:auto;border:0;" />`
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
      template: settings.subscriberEmail?.html?.trim() || '',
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
      template,
      title,
    } = this.parts;
    const dateLabel = publishDate ? ` / ${publishDate}` : '';
    const href = escapeHtml(articleUrl);
    const optOut = escapeHtml(unsubscribeUrl);
    const footer = emailFooter({
      brand,
      location,
      socialHtml,
      unsubscribeUrl: optOut,
      note: 'You are receiving this because you subscribed to Threads.',
    });
    const tokens = {
      articleUrl: href,
      brand,
      content: contentHtml,
      excerpt,
      footer,
      header: emailHeader({ brand, href: escapeHtml(base) }),
      hero: hero ? `<tr><td style="padding:34px 0 0;">${hero}</td></tr>` : '',
      label: emailLabel(`Threads${dateLabel}`),
      location,
      publishDate,
      readMoreButton: emailButton(href, 'Read the full issue'),
      socialLinks: socialHtml,
      title,
      unsubscribeUrl: optOut,
    };

    return emailDocument({
      title,
      preheader: excerpt,
      content: renderSubscriberEmailHtml(template, tokens),
    });
  }
}
