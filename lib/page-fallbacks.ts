/**
 * The sitemap was a fixed route before it became a CMS page. Databases seeded
 * before that change have no Sitemap document, so both the public and preview
 * routes fall back to this layout. A published CMS page always wins.
 */
export const SITEMAP_FALLBACK_PAGE = {
  slug: 'sitemap',
  title: 'Sitemap',
  meta: {
    title: 'Sitemap | Your Seamstress',
    description:
      'A visual sitemap of Your Seamstress: every page, service, gallery piece and Threads note in one place.',
  },
  layout: [
    {
      blockType: 'hero',
      eyebrow: 'Sitemap',
      title: 'Every page, in one place.',
      lead: 'A visual index of the shop website: pages, services, gallery pieces and notes from the workroom.',
    },
    { blockType: 'sitemap', showXmlLink: true },
  ],
};

export function pageFallback(slug: string[]) {
  return slug.length === 1 && slug[0] === 'sitemap' ? SITEMAP_FALLBACK_PAGE : null;
}
