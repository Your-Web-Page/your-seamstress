/** Module for globals (payload/seed/globals.ts). */
import type { Payload } from 'payload';
import { COMPANY } from '@/payload/seed/company';
import { SERVICES } from '@/payload/seed/services';
import { SUBSCRIBER_EMAIL_HTML } from '@/payload/seed/email';
import { sectionsToLexical, textToLexical } from '@/payload/seed/lib/lexical';
import type { MacroMap } from '@/lib/macros/macros';

/** SETTINGS_SEO. */
export const SETTINGS_SEO = {
  title: 'Seamstress in Charlottetown | Your Seamstress and Embroidery',
  description:
    `Sana’s tailoring and embroidery shop in Charlottetown, PEI. Open ${COMPANY.hours}.`,
};

/** SETTINGS_KEYWORDS. */
export const SETTINGS_KEYWORDS = [
  'tailoring Charlottetown',
  'embroidery Prince Edward Island',
  'clothing alterations PEI',
  'custom clothing Charlottetown',
  'bridal alterations Charlottetown',
  'embroidery services Canada',
  'seamstress Charlottetown',
];

/** SocialSeedState type. */
type SocialSeedState = {
  meta?: {
    appId?: string | null;
    appSecret?: string | null;
  } | null;
};

/** seedSocial. */
export async function seedSocial(payload: Payload): Promise<void> {
  const current = (await payload.findGlobal({
    slug: 'social',
    depth: 0,
    overrideAccess: true,
  })) as SocialSeedState | null;
  const meta = current?.meta;
  const hasMetaCredentials = Boolean(
    typeof meta?.appId === 'string' &&
      meta.appId.trim() &&
      typeof meta?.appSecret === 'string' &&
      meta.appSecret.trim(),
  );

  await payload.updateGlobal({
    slug: 'social',
    data: {
      email: {
        enabled: true,
        fromName: COMPANY.brand,
        fromEmail: COMPANY.email,
        title: '{{title}}',
        template: SUBSCRIBER_EMAIL_HTML,
      },
      ...(hasMetaCredentials
        ? {}
        : {
            meta: {
              enabled: false,
              appId: '',
              appSecret: '',
              facebook: { enabled: false, accessToken: '' },
              instagram: { enabled: false, accessToken: '' },
            },
          }),
    },
    overrideAccess: true,
  });
}

/** seedSettings. */
export async function seedSettings(payload: Payload): Promise<void> {
  await payload.updateGlobal({
    slug: 'settings',
    data: {
      brand: COMPANY.brand,
      seoName: COMPANY.seoName,
      domain: COMPANY.domain,
      meta: SETTINGS_SEO,
      priceRange: COMPANY.priceRange,
      location: {
        streetNumber: COMPANY.location.streetNumber,
        streetAddress: COMPANY.location.streetAddress,
        city: COMPANY.location.city,
        province: COMPANY.location.province,
        provinceCode: COMPANY.location.provinceCode,
        country: COMPANY.location.country,
        countryCode: COMPANY.location.countryCode,
        postalCode: COMPANY.location.postalCode,
        summary: COMPANY.location.summary,
      },
      legal: {
        entity: COMPANY.legal.entity,
        tradeNameStatement: COMPANY.legal.tradeNameStatement,
        copyrightHolder: COMPANY.legal.copyrightHolder,
      },
      credit: COMPANY.credit,
      areaServed: COMPANY.reach.areaServed.map((label) => ({ label })),
      keywords: SETTINGS_KEYWORDS.map((keyword) => ({ keyword })),
      social: COMPANY.social,
      postsEnabled: true,
      contentRoutes: {
        projects: {
          label: 'Our Work',
          singularLabel: 'Our Work',
          pluralLabel: 'Our Work',
          slug: 'our-work',
        },
        posts: {
          label: 'Threads',
          singularLabel: 'Thread',
          pluralLabel: 'Threads',
          slug: 'threads',
        },
        services: {
          label: 'Services',
          singularLabel: 'Service',
          pluralLabel: 'Services',
          slug: 'services',
        },
      },
    },
    overrideAccess: true,
  });
}

/**
 * seedNavigationAndFooter.
 * @param payload - The payload parameter.
 * @param macros - The macros parameter.
 */
export async function seedNavigationAndFooter(payload: Payload, macros?: MacroMap): Promise<void> {
  const [pageDocs, serviceDocs] = await Promise.all([
    payload.find({ collection: 'pages', limit: 1000, pagination: false, overrideAccess: true }),
    payload.find({ collection: 'services', limit: 1000, pagination: false, overrideAccess: true }),
  ]);

  const pageItem = (slug: string, label?: string) => {
    const doc = pageDocs.docs.find((candidate: any) => candidate.slug === slug);
    return doc
      ? { link: { type: 'internal' as const, internal: { relationTo: 'pages' as const, value: String(doc.id) }, label: textToLexical(label ?? doc.title) } }
      : null;
  };

  const serviceItem = (slug: string, label?: string) => {
    const doc = serviceDocs.docs.find((candidate: any) => candidate.slug === slug);
    return doc
      ? { link: { type: 'internal' as const, internal: { relationTo: 'services' as const, value: String(doc.id) }, label: textToLexical(label ?? doc.title) } }
      : null;
  };

  const present = <T,>(items: (T | null)[]): T[] => items.filter((item): item is T => Boolean(item));

  const servicesNavItem = pageItem('services', 'Services');
  const servicesDropdownItems = present(
    SERVICES.map((service) => serviceItem(service.slug, service.title)),
  );
  const contactPage = pageDocs.docs.find((candidate: any) => candidate.slug === 'contact');
  const headerCta = contactPage
    ? {
        enabled: true,
        type: 'internal' as const,
        internal: { relationTo: 'pages' as const, value: String(contactPage.id) },
        label: textToLexical('Book now'),
        newTab: false,
      }
    : undefined;

  await payload.updateGlobal({
    slug: 'navigation',
    data: {
      items: present([
        pageItem('where-we-work', 'Visit'),
        servicesNavItem
          ? {
              ...servicesNavItem,
              dropdownEyebrow: 'Services',
              dropdownHeading: 'Tailoring and embroidery, made to measure.',
              dropdownCtaLabel: 'Explore all services',
              children: servicesDropdownItems,
            }
          : null,
        pageItem('our-work', 'Our Work'),
        pageItem('about', 'About'),
        pageItem('process', 'Our Process'),
        pageItem('testimonials', 'Testimonials'),
        pageItem('posts', 'Threads'),
        pageItem('faq', 'FAQ'),
      ]),
      ...(headerCta ? { ctaLink: headerCta } : {}),
    },
    overrideAccess: true,
  });

  await payload.updateGlobal({
    slug: 'footer',
    data: {
      tagline: 'A tailoring and embroidery shop in Charlottetown.',
      contact: sectionsToLexical(
        [{ paragraphs: [[{ macro: 'email' }], [{ macro: 'phone' }]] }],
        macros,
      ),
      columns: [
        { label: 'Services', items: present(SERVICES.map((service) => serviceItem(service.slug, service.title))) },
        { label: 'Explore', items: present(['where-we-work', 'about', 'gallery', 'process', 'testimonials', 'posts', 'faq'].map((slug) => pageItem(slug))) },
        { label: 'Get in touch', items: present(['contact', 'privacy', 'terms'].map((slug) => pageItem(slug))) },
      ],
      bottomLinks: present([
        pageItem('accessibility', 'Accessibility'),
        pageItem('sitemap', 'Sitemap'),
      ]),
    },
    overrideAccess: true,
  });
}
