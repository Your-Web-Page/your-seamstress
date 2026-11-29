/** Module for seo (payload/plugins/seo.ts). */
import { seoPlugin } from '@payloadcms/plugin-seo';
import type { PayloadRequest } from 'payload';
import { getServerSideURL } from '@/lib/http/get-url';
import { lexicalToPlainText } from '@/lib/lexical/text';
import { buildSeoTitle } from '@/lib/seo/seo';
import {
  contentRoutesWithDefaults,
  pageSectionKey,
  publicPagePath,
  sectionPath,
} from '@/lib/routing/content-routes';

const collectionPrefixes: Record<string, string> = {
  pages: '',
  testimonials: '/testimonials/',
};

/** getBrandName. */
async function getBrandName(req: PayloadRequest): Promise<string> {
  try {
    const settings = (await req.payload.findGlobal({ slug: 'settings', depth: 0 })) as
      | { brand?: null | string; seoName?: null | string }
      | null;
    return String(settings?.seoName || settings?.brand || '').trim();
  } catch {
    return '';
  }
}

/** createSeoPlugin. */
export function createSeoPlugin() {
  return seoPlugin({
    collections: ['pages', 'services', 'projects', 'posts', 'testimonials'],
    globals: ['settings'],
    uploadsCollection: 'media',
    tabbedUI: true,
    generateTitle: async ({ doc, req }) =>
      buildSeoTitle(
        String(doc?.title || doc?.name || doc?.authorName || ''),
        await getBrandName(req),
      ),
    generateDescription: ({ doc }) =>
      String(
        lexicalToPlainText(doc?.excerpt) ||
          lexicalToPlainText(doc?.summary) ||
          lexicalToPlainText(doc?.short) ||
          lexicalToPlainText(doc?.description) ||
          lexicalToPlainText(doc?.quote) ||
          '',
      ),
    generateURL: async ({ doc, collectionSlug, req }) => {
      if (!doc?.slug) return getServerSideURL();
      const settings = await req.payload
        .findGlobal({ slug: 'settings', depth: 0, overrideAccess: true })
        .catch(() => null);
      const routes = contentRoutesWithDefaults(settings);
      const origin = getServerSideURL();

      if (collectionSlug === 'pages') {
        const pageSection = pageSectionKey(doc.slug);
        return `${origin}${pageSection ? sectionPath(pageSection, routes) : publicPagePath(doc.slug, routes)}`;
      }
      if (collectionSlug === 'projects') {
        return `${origin}${sectionPath('projects', routes, String(doc.slug))}`;
      }
      if (collectionSlug === 'posts') {
        return `${origin}${sectionPath('posts', routes, String(doc.slug))}`;
      }
      if (collectionSlug === 'services') {
        return `${origin}${sectionPath('services', routes, String(doc.slug))}`;
      }

      const prefix = collectionSlug ? collectionPrefixes[collectionSlug] : undefined;
      return `${origin}${prefix || '/'}${doc.slug}`;
    },
  });
}
