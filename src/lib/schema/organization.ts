/** Module for organization (lib/schema/organization.ts). */
import type { Service } from '@/lib/cms';
import type { JsonLdNode } from '@/lib/schema/types';
import { getSocialLinks } from '@/lib/site/social-links';
import { organizationId, websiteId } from '@/lib/schema/ids';
import { normalizeEmailAddress } from '@/lib/site/contact';
import { getBaseUrl, resolveOgImageUrl, type SeoImage } from '@/lib/seo/seo';
import { contentRoutes, sectionPath } from '@/lib/routing/content-routes';

/** postalAddress. */
function postalAddress(settings: any): JsonLdNode | undefined {
  const location = settings?.location;
  if (!location?.city && !location?.country) return undefined;
  const streetAddress = [location.streetNumber, location.streetAddress || location.street]
    .filter((part) => typeof part === 'string' && part.trim().length > 0)
    .join(' ');
  return {
    '@type': 'PostalAddress',
    ...(streetAddress ? { streetAddress } : {}),
    ...(location.city ? { addressLocality: location.city } : {}),
    ...(location.province ? { addressRegion: location.provinceCode || location.province } : {}),
    ...(location.postalCode ? { postalCode: location.postalCode } : {}),
    ...(location.countryCode || location.country
      ? { addressCountry: location.countryCode || location.country }
      : {}),
  };
}

/** Build the JSON-LD Organization / ProfessionalService node from CMS settings. */
export function organizationNode(
  settings: any,
  { services = [] }: { services?: Service[] } = {},
): JsonLdNode {
  const base = getBaseUrl();
  const routes = contentRoutes(settings);
  const seoName = settings?.seoName || settings?.brand;
  // Google requires a publisher logo for article rich results, so fall back to the site icon.
  const logo =
    resolveOgImageUrl(settings?.meta?.image as SeoImage | undefined) ||
    `${base}/icons/android-chrome-512x512.png`;
  const sameAs = getSocialLinks(settings?.social).map(({ href }) => href);
  const address = postalAddress(settings);
  const email = normalizeEmailAddress(settings?.email);
  const areaServed = (settings?.areaServed || [])
    .map((item: { label?: string }) => item?.label)
    .filter(Boolean);
  const knowsAbout = services.map((service) => service.title).filter(Boolean);
  const offerCatalog = services.length
    ? {
        '@type': 'OfferCatalog',
        ...(seoName ? { name: `${seoName} services` } : {}),
        itemListElement: services.map((service) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: service.title,
            description: service.meta?.description || service.short,
            url: `${base}${sectionPath('services', routes, service.slug)}`,
          },
        })),
      }
    : undefined;

  return {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': organizationId(),
    name: seoName,
    ...(settings?.legal?.entity ? { legalName: settings.legal.entity } : {}),
    url: base,
    ...(settings?.meta?.description ? { description: settings.meta.description } : {}),
    ...(email ? { email } : {}),
    ...(settings?.schemaTelephone
      ? {
          telephone: settings.schemaTelephone,
          contactPoint: {
            '@type': 'ContactPoint',
            telephone: settings.schemaTelephone,
            ...(email ? { email } : {}),
            contactType: 'customer service',
            ...(areaServed.length ? { areaServed } : {}),
            availableLanguage: ['English'],
          },
        }
      : {}),
    ...(logo
      ? {
          image: logo,
          logo: {
            '@type': 'ImageObject',
            url: logo,
            ...(seoName ? { caption: seoName } : {}),
          },
        }
      : {}),
    ...(address ? { address } : {}),
    ...(areaServed.length ? { areaServed } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(knowsAbout.length ? { knowsAbout } : {}),
    ...(offerCatalog ? { hasOfferCatalog: offerCatalog } : {}),
    ...(settings?.legal?.tradeNameStatement
      ? { disambiguatingDescription: settings.legal.tradeNameStatement }
      : {}),
    ...(settings?.domain ? { identifier: settings.domain } : {}),
    ...(settings?.priceRange ? { priceRange: settings.priceRange } : {}),
  };
}

/** Build the JSON-LD WebSite node from CMS settings. */
export function websiteNode(settings: any): JsonLdNode {
  const base = getBaseUrl();
  const seoName = settings?.seoName || settings?.brand;
  return {
    '@type': 'WebSite',
    '@id': websiteId(),
    url: base,
    name: seoName,
    ...(settings?.meta?.description ? { description: settings.meta.description } : {}),
    publisher: { '@id': organizationId() },
    copyrightHolder: { '@id': organizationId() },
    inLanguage: 'en-CA',
  };
}
