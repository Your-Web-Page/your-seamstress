import type { Payload } from 'payload';
import type { Newsletter, Setting } from '@/payload-types';
import type { MacroMap } from '@/lib/macros';
import { resolveThreadImage } from '@/lib/thread-image';
import { cleanEmailHtml, cleanEmailText } from '@/lib/email/text';
import { lexicalToPlainText } from '@/lib/lexical/text';
import { escapeHtml, safeUrl } from './html';
import { renderNewsletterContent } from './content';
import {
  renderSubscriberEmailHtml,
  type SubscriberEmailTokens,
} from './template';

type CreateNewsletterEmailArgs = {
  base: string;
  macros: MacroMap;
  newsletter: Newsletter;
  payload: Payload;
  settings: Setting;
};

type NewsletterEmailParts = {
  articleUrl: string;
  contentHtml: string;
  excerpt: string;
  heroAlt: string;
  heroUrl: string;
  macros: MacroMap;
  publishDate: string;
  template: string;
  title: string;
};

export class NewsletterEmail {
  private constructor(private readonly parts: NewsletterEmailParts) {}

  static async create({
    base,
    macros,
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
    const heroImage = resolveThreadImage({ base, newsletter, settings });
    const resolvedHeroUrl = safeUrl(heroImage.url, base);
    const heroUrl =
      resolvedHeroUrl && resolvedHeroUrl !== base
        ? resolvedHeroUrl
        : `${base}/og-default.jpg`;
    const heroAlt = escapeHtml(heroImage.alt || cleanEmailText(newsletter.title));
    const template = settings.subscriberEmail?.html?.trim() || '';

    if (!template) {
      throw new Error(
        'The subscriber email HTML is missing. Re-seed the site or add the email template in Settings.',
      );
    }

    return new NewsletterEmail({
      articleUrl,
      contentHtml,
      excerpt: escapeHtml(cleanEmailText(lexicalToPlainText(newsletter.excerpt))),
      heroAlt,
      heroUrl: escapeHtml(heroUrl),
      macros,
      publishDate: escapeHtml(cleanEmailText(newsletter.publishDate)),
      template,
      title: escapeHtml(cleanEmailText(newsletter.title)),
    });
  }

  render(unsubscribeUrl: string): string {
    const {
      articleUrl,
      contentHtml,
      excerpt,
      heroAlt,
      heroUrl,
      macros,
      publishDate,
      template,
      title,
    } = this.parts;
    const href = escapeHtml(articleUrl);
    const optOut = escapeHtml(unsubscribeUrl);
    const tokens: SubscriberEmailTokens = {
      articleUrl: href,
      content: contentHtml,
      excerpt,
      heroAlt,
      heroUrl,
      publishDate,
      title,
      unsubscribeUrl: optOut,
    };

    return renderSubscriberEmailHtml(template, tokens, macros);
  }
}
