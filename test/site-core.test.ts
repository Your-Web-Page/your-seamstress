import assert from 'node:assert/strict';
import test from 'node:test';
import { formatPostalAddress, resolveContact, telHref } from '@your-web-page/yourweb-core/lib/site/contact';
import { buildNavItems } from '../src/components/site-header/nav';
import { contentRoutes } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { normalizeEmailAddress } from '@your-web-page/yourweb-core/lib/site/contact';
import { requireEnv } from '@your-web-page/yourweb-core/lib/http/env';
import { getAllowedOrigins, getServerSideURL } from '@your-web-page/yourweb-core/lib/http/get-url';
import {
  linkLabelText,
  resolveItemLink,
  resolveLink,
  safeHref,
} from '@your-web-page/yourweb-core/lib/routing/links';
import { getRequestOrigin } from '@your-web-page/yourweb-core/lib/http/request-origin';
import { canonicalPagePath, canonicalPageSlug } from '@your-web-page/yourweb-core/lib/routing/links';
import { isValidEmail, isValidOptionalUrl } from '@your-web-page/yourweb-core/lib/http/validation';
import { COMPANY } from '@/content/seed/company';
import { textToLexical } from '@your-web-page/yourweb-core/payload/seed/lib/lexical';

function restoreEnv(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

function requestWith(headers: Record<string, string>, origin = 'https://yourseamstress.ca') {
  return {
    headers: new Headers(headers),
    nextUrl: { origin, protocol: 'https:' },
  } as any;
}

const seededRoutes = contentRoutes({
  contentRoutes: {
    projects: { label: 'Projects', slug: 'projects' },
    posts: { label: 'Posts', slug: 'posts' },
    services: { label: 'Services', slug: 'services' },
    testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
    faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
  },
});

test('phone hrefs normalise North American numbers', () => {
  assert.equal(telHref('902.315.3691'), 'tel:+19023153691');
  assert.equal(telHref('+1 902-315-3691'), 'tel:+19023153691');
  assert.equal(telHref('1 902 315 3691'), 'tel:+19023153691');
  assert.equal(telHref('555-0100'), 'tel:5550100');
});

test('canonical routes trim page slugs and build home shortcuts', () => {
  assert.equal(canonicalPageSlug(' /projects/ '), 'projects');
  assert.equal(canonicalPagePath('projects'), '/projects');
  assert.equal(canonicalPagePath('home'), '/');
  assert.equal(canonicalPagePath('   '), '/');
});

test('safe hrefs allow site paths, anchors and supported protocols only', () => {
  assert.equal(safeHref(' /contact '), '/contact');
  assert.equal(safeHref('/projects?x=1'), '/projects?x=1');
  assert.equal(safeHref('#booking'), '#booking');
  assert.equal(safeHref('https://example.com/a'), 'https://example.com/a');
  assert.equal(safeHref('mailto:info@example.com'), 'mailto:info@example.com');
  assert.equal(safeHref('tel:+19023153691'), 'tel:+19023153691');
  assert.equal(safeHref('javascript:alert(1)'), null);
  assert.equal(safeHref('//evil.example.com'), null);
  assert.equal(safeHref(42), null);
});

test('resolveLink handles page, service, project, Post and external links', () => {
  assert.deepEqual(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'pages', value: { slug: 'projects', title: 'Projects' } },
      },
      '',
      seededRoutes,
    ),
    { href: '/projects', label: 'Projects', newTab: false },
  );
  assert.deepEqual(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'services', value: { slug: 'tailoring', title: 'Tailoring' } },
      },
      '',
      seededRoutes,
    ),
    { href: '/services/tailoring', label: 'Tailoring', newTab: false },
  );
  assert.deepEqual(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'projects', value: { slug: 'dress', title: 'Dress' } },
      },
      '',
      seededRoutes,
    ),
    { href: '/projects/dress', label: 'Dress', newTab: false },
  );
  assert.deepEqual(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'posts', value: { slug: 'spring', title: 'Spring' } },
      },
      '',
      seededRoutes,
    ),
    { href: '/posts/spring', label: 'Spring', newTab: false },
  );
  assert.deepEqual(
    resolveLink({ type: 'external', url: 'https://example.com', newTab: true }, 'Example'),
    { href: 'https://example.com', label: 'Example', newTab: true },
  );
  assert.deepEqual(
    resolveLink({ type: 'external', url: '/contact', label: 'Contact' }),
    { href: '/contact', label: 'Contact', newTab: false },
  );
});

test('resolveLink uses a macro link for a custom URL', () => {
  assert.deepEqual(
    resolveLink(
      {
        type: 'external',
        urlSource: 'macro',
        macro: {
          key: 'phone',
          value: COMPANY.phone,
          link: { url: COMPANY.phoneHref, newTab: false },
        },
        label: textToLexical('Call the shop'),
      },
      '',
      seededRoutes,
    ),
    { href: COMPANY.phoneHref, label: 'Call the shop', newTab: false },
  );

  assert.deepEqual(
    resolveLink({
      type: 'external',
      urlSource: 'macro',
      macro: { key: 'email', value: COMPANY.email, link: { url: `mailto:${COMPANY.email}` } },
    }),
    { href: `mailto:${COMPANY.email}`, label: COMPANY.email, newTab: false },
  );
});

test('resolveLink hides a macro link without a URL', () => {
  assert.equal(
    resolveLink({
      type: 'external',
      urlSource: 'macro',
      macro: { key: 'hours', value: '9 AM to 8 PM' },
    }),
    null,
  );
});

test('resolveLink rejects disabled, malformed and unknown relationships', () => {
  assert.equal(resolveLink({ enabled: false, type: 'external', url: '/contact' }), null);
  assert.equal(resolveLink({ type: 'external', url: 'javascript:alert(1)' }), null);
  assert.equal(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'testimonials', value: { slug: 'review' } },
      },
      '',
      seededRoutes,
    )?.href,
    `/${seededRoutes.testimonials.slug}`,
  );
  assert.equal(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'galleries', value: { slug: 'review' } },
      },
      '',
      seededRoutes,
    ),
    null,
  );
  assert.equal(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'pages', value: 'not-populated' as never },
      },
      '',
      seededRoutes,
    ),
    null,
  );
  assert.equal(resolveLink(null), null);
});

test('link labels read plain and Lexical text', () => {
  assert.equal(linkLabelText('  Contact  '), 'Contact');
  assert.equal(linkLabelText(textToLexical('Contact')), 'Contact');
});

test('nested navigation links resolve from the item group', () => {
  assert.deepEqual(
    resolveItemLink(
      {
        label: textToLexical('Contact'),
        link: { type: 'internal', internal: { relationTo: 'pages', value: { slug: 'contact' } } },
      },
      seededRoutes,
    ),
    { href: '/contact', label: 'Contact', newTab: false },
  );
  assert.equal(
    resolveItemLink({ type: 'external', url: '/faq', label: textToLexical('FAQ') }, seededRoutes),
    null,
  );
});

test('navigation section labels follow the Settings label', () => {
  const renamed = {
    ...seededRoutes,
    projects: { ...seededRoutes.projects, label: 'Portfolio' },
  };
  assert.deepEqual(
    resolveItemLink(
      {
        link: {
          type: 'section',
          section: 'projects',
          label: textToLexical('Old projects name'),
        },
      },
      renamed,
    ),
    { href: '/projects', label: 'Portfolio', newTab: false },
  );
});

test('navigation dropdown can be switched off while keeping its items', () => {
  const item = {
    id: 'nav-services',
    link: { type: 'section', section: 'services', label: textToLexical('Services') },
    dropdownEnabled: false,
    children: [
      {
        id: 'nav-child',
        link: {
          type: 'internal',
          internal: { relationTo: 'pages', value: { slug: 'contact' } },
        },
      },
    ],
  };

  const [off] = buildNavItems({ items: [item] }, seededRoutes);
  assert.equal(off.children.length, 0);
  assert.equal(off.link.href, '/services');

  const [on] = buildNavItems(
    { items: [{ ...item, dropdownEnabled: true }] },
    seededRoutes,
  );
  assert.equal(on.children.length, 1);
  assert.equal(on.children[0].link.href, '/contact');
});

test('postal addresses use structured Settings fields with fallbacks', () => {
  assert.equal(
    formatPostalAddress({
      streetNumber: '44',
      streetAddress: 'Beach Grove Rd #3',
      city: 'Charlottetown',
      province: 'Prince Edward Island',
      provinceCode: 'PE',
      postalCode: 'C1E 1Y5',
    }),
    '44 Beach Grove Rd #3, Charlottetown, PE C1E 1Y5',
  );
  assert.equal(
    formatPostalAddress({ streetAddress: '1 Main St', city: 'Charlottetown' }),
    '1 Main St, Charlottetown',
  );
  assert.equal(formatPostalAddress(null), '');
  assert.equal(formatPostalAddress([]), '');
});

test('contact details come from macros and seeded location only', () => {
  const contact = resolveContact(
    {
      email: { key: 'email', value: ' HELLO@EXAMPLE.CA ' },
      phone: { key: 'phone', value: '902-555-0100', url: 'tel:+19025550100' },
      address: { key: 'address', value: ' 44 Beach Grove Road ' },
      hours: { key: 'hours', value: ' By appointment ' },
    },
    { city: 'Ignored' },
  );

  assert.deepEqual(contact, {
    email: 'hello@example.ca',
    phone: '902-555-0100',
    phoneHref: 'tel:+19025550100',
    schemaTelephone: '+19025550100',
    address: '44 Beach Grove Road',
    hours: 'By appointment',
  });

  const fallback = resolveContact({}, {
    streetNumber: '44',
    streetAddress: 'Beach Grove Rd #3',
    city: 'Charlottetown',
    provinceCode: 'PE',
    postalCode: 'C1E 1Y5',
  });
  assert.equal(fallback.email, '');
  assert.equal(fallback.phone, '');
  assert.equal(fallback.address, '44 Beach Grove Rd #3, Charlottetown, PE C1E 1Y5');
  assert.equal(fallback.hours, '');
  assert.equal(fallback.phoneHref, '');
  assert.equal(fallback.schemaTelephone, '');
});

test('normalizeEmailAddress lowercases and trims only strings', () => {
  assert.equal(normalizeEmailAddress('  ADA@Example.CA '), 'ada@example.ca');
  assert.equal(normalizeEmailAddress(null), '');
  assert.equal(normalizeEmailAddress(123), '');
});

test('server URL comes only from NEXT_PUBLIC_SERVER_URL', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  try {
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca/';
    assert.equal(getServerSideURL(), 'https://yourseamstress.ca');
    const origins = getAllowedOrigins();
    assert.ok(origins.includes('https://yourseamstress.ca'));

    delete process.env.NEXT_PUBLIC_SERVER_URL;
    assert.equal(getServerSideURL(), '');
  } finally {
    restoreEnv('NEXT_PUBLIC_SERVER_URL', previous);
  }
});

test('development origins allow the local admin and API requests', () => {
  const previousEnv = process.env.NODE_ENV;
  const previousPort = process.env.PORT;
  const env = process.env as Record<string, string | undefined>;
  try {
    env.NODE_ENV = 'development';
    env.PORT = '4567';

    const origins = getAllowedOrigins();
    assert.ok(origins.includes('http://localhost:3001'));
    assert.ok(origins.includes('http://127.0.0.1:3001'));
    assert.ok(origins.includes('http://localhost:4567'));

    env.NODE_ENV = 'production';
    const productionOrigins = getAllowedOrigins();
    assert.equal(productionOrigins.includes('http://localhost:3001'), false);
  } finally {
    restoreEnv('NODE_ENV', previousEnv);
    restoreEnv('PORT', previousPort);
  }
});

test('request origins use allow-listed forwarded hosts', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  try {
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca';

    assert.equal(
      getRequestOrigin(
        requestWith({
          host: 'internal:3001',
          'x-forwarded-host': 'yourseamstress.ca, proxy.internal',
          'x-forwarded-proto': 'https',
        }),
      ),
      'https://yourseamstress.ca',
    );

    assert.equal(
      getRequestOrigin(requestWith({ host: 'evil.example.com', 'x-forwarded-proto': 'https' })),
      'https://yourseamstress.ca',
    );
  } finally {
    restoreEnv('NEXT_PUBLIC_SERVER_URL', previous);
  }
});

test('requireEnv returns trimmed values and rejects missing variables', () => {
  const previous = process.env.TEST_REQUIRED_VALUE;
  try {
    process.env.TEST_REQUIRED_VALUE = '  configured  ';
    assert.equal(requireEnv('TEST_REQUIRED_VALUE'), 'configured');
    delete process.env.TEST_REQUIRED_VALUE;
    assert.throws(() => requireEnv('TEST_REQUIRED_VALUE'), /is required/);
  } finally {
    restoreEnv('TEST_REQUIRED_VALUE', previous);
  }
});

test('email and optional URL validation reject unsafe values', () => {
  assert.equal(isValidEmail(' ada@example.ca '), true);
  assert.equal(isValidEmail('ada@example'), false);
  assert.equal(isValidOptionalUrl(''), true);
  assert.equal(isValidOptionalUrl('https://example.ca'), true);
  assert.equal(isValidOptionalUrl('http://example.ca'), true);
  assert.equal(isValidOptionalUrl('ftp://example.ca'), false);
  assert.equal(isValidOptionalUrl('example.ca'), false);
});
