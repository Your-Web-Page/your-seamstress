import { seoPlugin } from '@payloadcms/plugin-seo';
import type { PayloadRequest } from 'payload';
import { getServerSideURL } from '@/lib/get-url';
import { lexicalToPlainText } from '@/lib/lexical/text';
import { buildSeoTitle } from '@/lib/seo';
import { canonicalPageSlug } from '@/lib/routes';

const collectionPrefixes: Record<string, string> = {
  pages: '',
  services: '/services/',
  projects: '/gallery/',
  newsletter: '/threads/',
  testimonials: '/testimonials/',
};

async function getBrandName(req: PayloadRequest): Promise<string> {
  try {
    const settings = await req.payload.findGlobal({ slug: 'settings', depth: 0 });
    return String((settings as { brand?: null | string })?.brand ?? '').trim();
  } catch {
    return '';
  }
}

export function createSeoPlugin() {
  return seoPlugin({
    collections: ['pages', 'services', 'projects', 'newsletter', 'testimonials'],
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
        doc?.metaDescription ||
          lexicalToPlainText(doc?.excerpt) ||
          lexicalToPlainText(doc?.summary) ||
          lexicalToPlainText(doc?.description) ||
          lexicalToPlainText(doc?.quote) ||
          '',
      ),
    generateURL: ({ doc, collectionSlug }) => {
      if (!doc?.slug) return getServerSideURL();
      const prefix = collectionSlug ? collectionPrefixes[collectionSlug] : undefined;
      const slug = collectionSlug === 'pages' ? canonicalPageSlug(String(doc.slug)) : doc.slug;
      return `${getServerSideURL()}${prefix || '/'}${slug}`;
    },
  });
}
