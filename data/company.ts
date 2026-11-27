export interface SocialLinks {
  facebook: string;
  instagram: string;
  yelp: string;
  linkedin: string;
  github: string;
  x: string;
}

export function getSocialLinks(social?: Partial<{ [K in keyof SocialLinks]: string | null }> | null) {
  const platforms: { key: keyof SocialLinks; label: string }[] = [
    { key: 'facebook', label: 'Facebook' },
    { key: 'instagram', label: 'Instagram' },
    { key: 'yelp', label: 'Yelp' },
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
  brand: 'Your Seamstress',
  shortMark: 'YOUR SEAMSTRESS',
  tagline: 'Tailoring and embroidery in Charlottetown.',
  domain: 'yourseamstress.ca',
  url: 'https://yourseamstress.ca',
  email: 'info@yourseamstress.ca',
  phone: '902-315-3691',
  phoneHref: 'tel:+19023153691',
  schemaTelephone: '+1-902-315-3691',
  priceRange: '',
  credit: {
    label: 'Made by',
    name: 'Your Web Page',
    url: 'https://yourwebpage.ca',
  },
  hours: '9 AM to 8 PM daily, by appointment only',
  mapAddress: '44 Beach Grove Road Unit 3, Charlottetown, PE C1E 1Y5',
  reviews: {
    google: 'https://search.google.com/local/writereview?placeid=ChIJr-8giIq3X0sRb1vM3GBkm0k',
  },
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
    entity: 'Your Seamstress',
    tradeNameStatement: 'Tailoring and custom embroidery in Charlottetown, PEI.',
    copyrightHolder: 'Your Seamstress',
    jurisdiction:
      'the laws of Prince Edward Island and the federal laws of Canada that apply there',
  },
  reach: {
    summary:
      'A tailoring and embroidery shop on Beach Grove Road in Charlottetown, serving Prince Edward Island and shipping embroidery orders across Canada.',
    workingStyle: '9 AM to 8 PM daily, by appointment only.',
    areaServed: ['Prince Edward Island', 'Canada'] as const,
  },
  social: {
    facebook: 'https://www.facebook.com/people/Your-Seamstress/61575495053065',
    instagram: 'https://www.instagram.com/your.seamstress/',
    yelp: 'https://www.yelp.ca/biz/your-seamstress-charlottetown?osq=Your+Seamstress',
    linkedin: '',
    github: '',
    x: '',
  } satisfies SocialLinks,
} as const;

/** CMS socials win, but fall back to the company defaults until the global is re-seeded. */
export function resolveSocialLinks(
  social?: Partial<{ [K in keyof SocialLinks]: string | null }> | null,
) {
  return getSocialLinks({ ...COMPANY.social, ...(social ?? {}) });
}
