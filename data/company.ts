export interface SocialLinks {
  facebook: string;
  instagram: string;
  linkedin: string;
  github: string;
  x: string;
}

export function getSocialLinks(social?: Partial<{ [K in keyof SocialLinks]: string | null }> | null) {
  const platforms: { key: keyof SocialLinks; label: string }[] = [
    { key: 'facebook', label: 'Facebook' },
    { key: 'instagram', label: 'Instagram' },
    { key: 'linkedin', label: 'LinkedIn' },
    { key: 'github', label: 'GitHub' },
    { key: 'x', label: 'X' },
  ];

  return platforms.flatMap(({ key, label }) => {
    const value = social?.[key]?.trim();
    if (!value) return [];
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:' ? [{ key, label, href: url.href }] : [];
    } catch {
      return [];
    }
  });
}

export const COMPANY = {
  brand: 'Your Web Page',
  shortMark: 'YOUR WEB PAGE',
  domain: 'yourwebpage.ca',
  url: 'https://yourwebpage.ca',
  email: 'hello@yourwebpage.ca',
  phone: '(902) 629-9691',
  phoneHref: 'tel:+19026299691',
  schemaTelephone: '+1-902-629-9691',
  priceRange: '$$',
  location: {
    streetNumber: '44',
    streetAddress: 'Beach Grove Rd #3',
    city: 'Charlottetown',
    province: 'Prince Edward Island',
    provinceCode: 'PE',
    country: 'Canada',
    countryCode: 'CA',
    postalCode: 'C1E 1Y5',
    summary: 'Charlottetown, Prince Edward Island, Canada',
    short: 'Charlottetown, PEI',
  },
  legal: {
    entity: 'NightTech Services Inc.',
    tradeNameStatement: 'Your Web Page is a trade name of NightTech Services Inc.',
    copyrightHolder: 'NightTech Services Inc.',
    jurisdiction:
      'the laws of Prince Edward Island and the federal laws of Canada that apply there',
  },
  reach: {
    summary:
      'Based in Charlottetown, serving Prince Edward Island, the rest of Canada and clients worldwide.',
    workingStyle: 'Remote-first, with in-person meetings available around Charlottetown.',
    areaServed: ['Prince Edward Island', 'Canada', 'Worldwide'] as const,
  },
  social: {
    facebook: '',
    instagram: '',
    linkedin: '',
    github: '',
    x: '',
  } satisfies SocialLinks,
} as const;
