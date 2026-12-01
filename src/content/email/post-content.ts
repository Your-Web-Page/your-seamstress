/**
 * Site-owned rendering for the content inside a post announcement email.
 *
 * Core no longer ships email typography or colour rules. The Lexical document
 * is converted here so every style token comes from the site's own email theme.
 */
import {
  convertLexicalToHTMLAsync,
  LinkHTMLConverterAsync,
} from '@payloadcms/richtext-lexical/html-async';
import type { Payload } from 'payload';
import type { Post } from '@your-web-page/yourweb-core/payload-types';
import { queryMacroMap } from '@your-web-page/yourweb-core/lib/cms/macros';
import { resolveMacrosInValue } from '@your-web-page/yourweb-core/lib/macros/macros';
import {
  publicPagePath,
  sectionPath,
  type ContentRoutes,
} from '@your-web-page/yourweb-core/lib/routing/content-routes';
import {
  resolveLink,
  type CmsLink,
} from '@your-web-page/yourweb-core/lib/routing/links';
import { safeUrl } from '@your-web-page/yourweb-core/lib/posts/html';
import { SITE_EMAIL } from './settings';

/** Arguments for rendering a post's Lexical content into email HTML. */
type RenderContentArgs = {
  articleUrl: string;
  base: string;
  payload: Payload;
  post: Post;
  routes: ContentRoutes;
};

/** Convert a post's Lexical rich-text content into email-safe inline-styled HTML. */
export async function renderPostContent({
  articleUrl,
  base,
  payload,
  post,
  routes,
}: RenderContentArgs): Promise<string> {
  const macros = await queryMacroMap(payload);
  const { theme } = SITE_EMAIL;

  return convertLexicalToHTMLAsync({
    data: resolveMacrosInValue(post.content, macros),
    populate: async ({ collectionSlug, id }) => {
      if (
        collectionSlug !== 'media' &&
        collectionSlug !== 'pages' &&
        collectionSlug !== 'posts' &&
        collectionSlug !== 'services' &&
        collectionSlug !== 'projects'
      ) {
        return undefined;
      }

      return (await payload.findByID({
        collection: collectionSlug,
        id,
        depth: 1,
        overrideAccess: false,
      })) as never;
    },
    converters: ({ defaultConverters }) => ({
      ...defaultConverters,
      ...LinkHTMLConverterAsync({
        internalDocToHref: async ({ linkNode, populate }) => {
          const ref = linkNode.fields.doc;
          if (!ref) return articleUrl;

          const doc =
            typeof ref.value === 'object'
              ? ref.value
              : await populate?.({
                  collectionSlug: ref.relationTo,
                  id: ref.value,
                });
          const slug = (doc as { slug?: string } | undefined)?.slug;
          if (!slug) return articleUrl;

          if (ref.relationTo === 'posts') {
            return safeUrl(sectionPath('posts', routes, slug), base);
          }
          if (ref.relationTo === 'projects') {
            return safeUrl(sectionPath('projects', routes, slug), base);
          }
          if (ref.relationTo === 'pages') {
            return safeUrl(publicPagePath(slug), base);
          }
          if (ref.relationTo === 'services') {
            return safeUrl(sectionPath('services', routes, slug), base);
          }
          return safeUrl(`/${slug}`, base);
        },
      }),
      paragraph: async ({
        node,
        nodesToHTML,
        providedCSSString,
        providedDirAttribute,
      }) => {
        const children = (await nodesToHTML({ nodes: node.children })).join('');
        return `<p${providedDirAttribute} style="margin:0 0 20px;font-family:${theme.sans};font-size:16px;line-height:1.75;color:${theme.body};${providedCSSString}">${children || '<br />'}</p>`;
      },
      heading: async ({
        node,
        nodesToHTML,
        providedCSSString,
        providedDirAttribute,
      }) => {
        const tag = node.tag === 'h3' || node.tag === 'h4' ? node.tag : 'h2';
        const children = (await nodesToHTML({ nodes: node.children })).join('');
        return `<${tag}${providedDirAttribute} style="margin:32px 0 14px;font-family:${theme.serif};font-size:${tag === 'h2' ? '28px' : '22px'};font-weight:400;line-height:1.25;color:${theme.primaryStrong};${providedCSSString}">${children}</${tag}>`;
      },
      list: async ({ node, nodesToHTML, providedCSSString, providedDirAttribute }) => {
        const tag = node.tag === 'ol' ? 'ol' : 'ul';
        const children = (await nodesToHTML({ nodes: node.children })).join('');
        return `<${tag}${providedDirAttribute} style="margin:0 0 20px;padding-left:22px;color:${theme.body};line-height:1.7;${providedCSSString}">${children}</${tag}>`;
      },
      listitem: async ({
        node,
        nodesToHTML,
        parent,
        providedCSSString,
        providedDirAttribute,
      }) => {
        const children = (await nodesToHTML({ nodes: node.children })).join('');
        const check =
          'listType' in parent && parent.listType === 'check'
            ? node.checked
              ? '&#9745; '
              : '&#9744; '
            : '';
        return `<li${providedDirAttribute} style="margin:0 0 8px;${check ? 'list-style:none;' : ''}${providedCSSString}">${check}${children}</li>`;
      },
      quote: async ({ node, nodesToHTML, providedCSSString, providedDirAttribute }) => {
        const children = (await nodesToHTML({ nodes: node.children })).join('');
        return `<blockquote${providedDirAttribute} style="margin:28px 0;padding:4px 0 4px 18px;border-left:3px solid ${theme.primary};color:${theme.body};${providedCSSString}">${children}</blockquote>`;
      },
      upload: async ({ node, populate }) => {
        const image = (
          typeof node.value === 'object'
            ? node.value
            : await populate?.({ collectionSlug: node.relationTo, id: node.value })
        ) as { url?: string; alt?: string } | undefined;
        if (!image || typeof image.url !== 'string') return '';

        const caption = node.fields?.caption
          ? `<p style="margin:8px 0 0;font-family:${theme.sans};font-size:13px;line-height:1.5;color:${theme.muted};">${escapeHtml(node.fields.caption)}</p>`
          : '';
        return `<div style="margin:26px 0;"><img src="${escapeHtml(safeUrl(image.url, base))}" alt="${escapeHtml(image.alt)}" style="display:block;width:100%;max-width:568px;height:auto;border:0;border-radius:2px;" />${caption}</div>`;
      },
      blocks: {
        linkBlock: async ({ node, populate }) => {
          const fields = node.fields as {
            link?: CmsLink;
            style?: string;
          };
          let link = fields.link;

          if (
            link?.type === 'internal' &&
            link.internal &&
            typeof link.internal.value === 'string'
          ) {
            const doc = await populate?.({
              collectionSlug: link.internal.relationTo,
              id: link.internal.value,
            } as never);
            link = { ...link, internal: { ...link.internal, value: doc as never } };
          }

          const resolved = resolveLink(link, '', routes);
          if (!resolved) return '';

          const style =
            fields.style === 'link'
              ? `color:${theme.primaryStrong};text-decoration:underline;font-weight:bold;`
              : `display:inline-block;background:${theme.wine};color:${theme.card};font-family:${theme.mono};font-size:11px;font-weight:700;letter-spacing:0.16em;line-height:1.2;text-transform:uppercase;text-decoration:none;padding:17px 28px;border-radius:2px;`;
          const target = resolved.newTab
            ? ' target="_blank" rel="noopener noreferrer"'
            : '';
          return `<p style="margin:24px 0;"><a href="${escapeHtml(safeUrl(resolved.href, base))}"${target} style="${style}">${escapeHtml(resolved.label)}</a></p>`;
        },
        mediaBlock: async ({ node, populate }) => {
          const fields = node.fields as {
            image?: { url?: string; alt?: string } | string;
            caption?: string;
          };
          const image = (
            typeof fields.image === 'string'
              ? await populate?.({ collectionSlug: 'media', id: fields.image })
              : fields.image
          ) as { url?: string; alt?: string } | undefined;
          if (!image || typeof image !== 'object' || !image.url) return '';

          const caption = fields.caption
            ? `<p style="margin:8px 0 0;font-family:${theme.sans};font-size:13px;line-height:1.5;color:${theme.muted};">${escapeHtml(fields.caption)}</p>`
            : '';
          return `<div style="margin:26px 0;"><img src="${escapeHtml(safeUrl(image.url, base))}" alt="${escapeHtml(image.alt)}" style="display:block;width:100%;max-width:568px;height:auto;border:0;border-radius:2px;" />${caption}</div>`;
        },
      },
    }),
  });
}

/** Local escape helper; keeps this renderer independent of core email markup. */
function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character] || character,
  );
}
