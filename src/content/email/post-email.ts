/**
 * Site-owned post announcement email renderer.
 *
 * Core sends subscriber email but deliberately owns no email HTML. This module
 * turns the published Post, its editable template and the site macros into the
 * complete HTML that core's PostMailer sends.
 */
import type { Payload } from 'payload';
import type { Post, Setting } from '@your-web-page/yourweb-core/payload-types';
import type { MacroMap } from '@your-web-page/yourweb-core/lib/macros/macros';
import type { PostEmailRenderer } from '@your-web-page/yourweb-core/lib/email/renderer';
import { contentRoutes, sectionPath } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { resolvePostImage } from '@your-web-page/yourweb-core/lib/media/post-image';
import { cleanEmailHtml, cleanEmailText } from '@your-web-page/yourweb-core/lib/email/text';
import { lexicalToPlainText } from '@your-web-page/yourweb-core/lib/lexical/text';
import { escapeHtml, safeUrl } from '@your-web-page/yourweb-core/lib/posts/html';
import {
  buildSectionEmailTokens,
  renderSubscriberEmailHtml,
  type SectionEmailToken,
  type SubscriberEmailTokens,
} from '@your-web-page/yourweb-core/lib/posts/template';
import { renderPostContent } from './post-content';
import { insertEmailHero } from './layout';

type CreatePostEmailArgs = {
  base: string;
  macros: MacroMap;
  payload: Payload;
  post: Post;
  settings: Setting;
  template: string;
};

type PostEmailParts = {
  articleUrl: string;
  contentHtml: string;
  excerpt: string;
  heroAlt: string;
  heroUrl: string;
  macros: MacroMap;
  publishDate: string;
  sectionTokens: Record<SectionEmailToken, string>;
  template: string;
  title: string;
};

/** Builds and formats the subscriber announcement for a published Post. */
class PostEmail {
  private constructor(private readonly parts: PostEmailParts) {}

  static async create({
    base,
    macros,
    payload,
    post,
    settings,
    template: rawTemplate,
  }: CreatePostEmailArgs): Promise<PostEmail> {
    const routes = contentRoutes(settings);
    const articleUrl = `${base}${sectionPath('posts', routes, post.slug)}`;
    const contentHtml = cleanEmailHtml(
      await renderPostContent({
        articleUrl,
        base,
        payload,
        post,
        routes,
      }),
    );
    const heroImage = resolvePostImage({ base, posts: post, settings });
    const resolvedHeroUrl = safeUrl(heroImage.url, base);
    const heroUrl =
      resolvedHeroUrl && resolvedHeroUrl !== base
        ? resolvedHeroUrl
        : `${base}/og-default.jpg`;
    const heroAlt = escapeHtml(heroImage.alt || cleanEmailText(post.title));
    // The edited template is content: if it predates a token, insert the same
    // hero card the seed provides instead of silently emailing without an image.
    const template = rawTemplate.includes('{{heroUrl}}')
      ? rawTemplate.trim()
      : insertEmailHero(rawTemplate.trim());

    if (!template) {
      throw new Error(
        'The subscriber email HTML is missing. Re-seed the site or add it in Posts → Posts publishing → Email.',
      );
    }

    return new PostEmail({
      articleUrl,
      contentHtml,
      excerpt: escapeHtml(cleanEmailText(lexicalToPlainText(post.excerpt))),
      heroAlt,
      heroUrl: escapeHtml(heroUrl),
      macros,
      publishDate: escapeHtml(cleanEmailText(post.publishDate)),
      sectionTokens: buildSectionEmailTokens(routes),
      template,
      title: escapeHtml(cleanEmailText(post.title)),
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
      sectionTokens,
      template,
      title,
    } = this.parts;
    const href = escapeHtml(articleUrl);
    const optOut = escapeHtml(unsubscribeUrl);
    const escapedSectionTokens = Object.fromEntries(
      Object.entries(sectionTokens).map(([name, value]) => [name, escapeHtml(value)]),
    ) as Record<SectionEmailToken, string>;
    const tokens: SubscriberEmailTokens = {
      articleUrl: href,
      content: contentHtml,
      excerpt,
      heroAlt,
      heroUrl,
      ...escapedSectionTokens,
      publishDate,
      title,
      unsubscribeUrl: optOut,
    };

    return renderSubscriberEmailHtml(template, tokens, macros);
  }
}

/** The site renderer core calls for every subscriber email. */
export const renderPostEmail: PostEmailRenderer = async (args) => {
  const email = await PostEmail.create(args);
  return (unsubscribeUrl) => email.render(unsubscribeUrl);
};
