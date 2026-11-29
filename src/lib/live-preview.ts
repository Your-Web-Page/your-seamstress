import { createHmac } from 'node:crypto';
import { CONTENT_SECTION_PAGE_SLUGS, pageSectionKey } from './content-routes';
import { toPreviewPath } from './preview-paths';
import { canonicalPagePath } from './routes';

export function getPreviewSecret(): string {
  const payloadSecret = process.env.PAYLOAD_SECRET?.trim() || 'default-secret-fallback';
  return createHmac('sha256', payloadSecret).update('payload-live-preview').digest('hex');
}

export interface LivePreviewUrlArgs {
  data?: Record<string, any> | null;
  collectionSlug?: string;
  globalSlug?: string;
  collectionConfig?: { slug?: string };
  globalConfig?: { slug?: string };
}

export const livePreviewUrl = (args: LivePreviewUrlArgs = {}) => {
  const { data, collectionSlug, globalSlug, collectionConfig, globalConfig } = args;
  const colSlug = collectionSlug || collectionConfig?.slug;
  const globSlug = globalSlug || globalConfig?.slug;

  const rawSlug = typeof data?.slug === 'string' ? data.slug.trim().replace(/^\/+/, '') : '';

  let route = '/';

  if (colSlug) {
    switch (colSlug) {
      case 'pages': {
        const pageSection = pageSectionKey(rawSlug);
        // Preview URLs use the stable CMS document slug. The preview route maps
        // it to whichever public URL segment Settings currently uses.
        route = !rawSlug || rawSlug === 'home'
          ? '/'
          : pageSection
            ? `/${CONTENT_SECTION_PAGE_SLUGS[pageSection]}`
            : canonicalPagePath(rawSlug);
        break;
      }
      case 'services':
        route = rawSlug ? `/services/${rawSlug}` : '/services';
        break;
      case 'projects':
        route = rawSlug
          ? `/${CONTENT_SECTION_PAGE_SLUGS.projects}/${rawSlug}`
          : `/${CONTENT_SECTION_PAGE_SLUGS.projects}`;
        break;
      case 'posts':
        route = rawSlug
          ? `/${CONTENT_SECTION_PAGE_SLUGS.posts}/${rawSlug}`
          : `/${CONTENT_SECTION_PAGE_SLUGS.posts}`;
        break;
      case 'faqs':
        route = '/faq';
        break;
      case 'testimonials':
        route = '/testimonials';
        break;
      case 'media':
      case 'users':
      default:
        route = '/';
        break;
    }
  } else if (globSlug) {
    switch (globSlug) {
      case 'footer':
      case 'navigation':
      case 'settings':
      default:
        route = '/';
        break;
    }
  }

  const cleanPath = route.startsWith('/') ? route : `/${route}`;
  const safePath = cleanPath.replace(/^\/{2,}/, '/');
  // Public routes are static, so drafts are rendered by the dedicated
  // dynamic preview route that mirrors the public path.
  const previewPath = toPreviewPath(safePath);

  const params = new URLSearchParams({
    path: previewPath,
    previewSecret: getPreviewSecret(),
  });

  // Relative to the admin origin, so preview opens with the same session.
  return `/api/draft/enable?${params.toString()}`;
};

export const livePreviewBreakpoints = [
  { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
  { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
  { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
];
