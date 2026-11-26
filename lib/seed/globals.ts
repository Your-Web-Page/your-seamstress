import type { Payload } from 'payload';
import { COMPANY } from '@/data/company';
import { SERVICES } from '@/data/services';

export async function seedSettings(payload: Payload): Promise<void> {
  await payload.updateGlobal({
    slug: 'settings',
    data: {
      brand: COMPANY.brand,
      shortMark: COMPANY.shortMark,
      domain: COMPANY.domain,
      meta: {
        title: 'Tailoring & custom embroidery in Charlottetown, PEI',
        description:
          'Your Seamstress offers alterations, custom clothing and machine embroidery in Charlottetown, Prince Edward Island. Over 8 years of experience, by appointment only.',
      },
      email: COMPANY.email,
      phone: COMPANY.phone,
      phoneHref: COMPANY.phoneHref,
      schemaTelephone: COMPANY.schemaTelephone,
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
      map: { address: COMPANY.mapAddress },
      legal: {
        entity: COMPANY.legal.entity,
        tradeNameStatement: COMPANY.legal.tradeNameStatement,
        copyrightHolder: COMPANY.legal.copyrightHolder,
      },
      credit: COMPANY.credit,
      areaServed: COMPANY.reach.areaServed.map((label) => ({ label })),
      social: COMPANY.social,
    },
    overrideAccess: true,
  });
}

export async function seedNavigationAndFooter(payload: Payload): Promise<void> {
  const [pageDocs, serviceDocs] = await Promise.all([
    payload.find({ collection: 'pages', limit: 1000, pagination: false, overrideAccess: true }),
    payload.find({ collection: 'services', limit: 1000, pagination: false, overrideAccess: true }),
  ]);

  const pageItem = (slug: string, label?: string) => {
    const doc = pageDocs.docs.find(
      (candidate: any) =>
        candidate.slug === slug ||
        (slug === 'threads' && candidate.slug === 'newsletters'),
    );
    return doc
      ? { link: { type: 'internal' as const, internal: { relationTo: 'pages' as const, value: String(doc.id) }, label: label ?? doc.title } }
      : null;
  };

  const serviceItem = (slug: string, label?: string) => {
    const doc = serviceDocs.docs.find((candidate: any) => candidate.slug === slug);
    return doc
      ? { link: { type: 'internal' as const, internal: { relationTo: 'services' as const, value: String(doc.id) }, label: label ?? doc.title } }
      : null;
  };

  const present = <T,>(items: (T | null)[]): T[] => items.filter((item): item is T => Boolean(item));

  const servicesNavItem = pageItem('services', 'Services');
  const servicesDropdownItems = present(
    SERVICES.map((service) => serviceItem(service.slug, service.title)),
  );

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
        pageItem('our-work', 'Gallery'),
        pageItem('about', 'About'),
        pageItem('process', 'Our Process'),
        pageItem('testimonials', 'Testimonials'),
        pageItem('threads', 'The Thread'),
        pageItem('faq', 'FAQ'),
      ]),
    },
    overrideAccess: true,
  });

  await payload.updateGlobal({
    slug: 'footer',
    data: {
      tagline: `Tailoring and custom embroidery in ${COMPANY.location.city}, ${COMPANY.location.province}. By appointment only, 9 AM to 8 PM daily.`,
      columns: [
        { label: 'Services', items: present(SERVICES.map((service) => serviceItem(service.slug, service.title))) },
        { label: 'Explore', items: present(['where-we-work', 'about', 'our-work', 'process', 'testimonials', 'threads', 'faq'].map((slug) => pageItem(slug))) },
        { label: 'Get in touch', items: present(['contact', 'privacy', 'terms'].map((slug) => pageItem(slug))) },
      ],
    },
    overrideAccess: true,
  });
}
