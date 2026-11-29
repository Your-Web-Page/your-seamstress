import assert from 'node:assert/strict';
import test from 'node:test';
import { autoLinkSegments, hasAutoLink, telHref } from './autolink';
import { formatPostalAddress, resolveContact } from './contact';
import { normalizeEmailAddress } from './email-address';
import { requireEnv } from './env';
import { getAllowedOrigins, getServerSideURL } from './get-url';
import {
  legacyCmsLink,
  legacyLink,
  linkLabelText,
  normalizeOptionalLink,
  normalizeThreadCopy,
  resolveItemLink,
  resolveLink,
  safeHref,
  withPageLinkToggles,
} from './links';
import { pageFallback, SITEMAP_FALLBACK_PAGE } from './page-fallbacks';
import { getRequestOrigin } from './request-origin';
import {
  canonicalPagePath,
  canonicalPageSlug,
  canonicalPublicHref,
  pageSlugCandidates,
  projectPath,
} from './routes';
import { isValidEmail, isValidOptionalUrl } from './validation';
import { textToLexical } from './seed/lexical';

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

test('auto-linking separates text, email and phone values', () => {
  const segments = autoLinkSegments('Email INFO@Example.ca or call (902) 315-3691.');

  assert.deepEqual(
    segments.map(({ type, value, href }) => ({ type, value, href })),
    [
      { type: 'text', value: 'Email ', href: undefined },
      { type: 'email', value: 'info@example.ca', href: 'mailto:info@example.ca' },
      { type: 'text', value: ' or call ', href: undefined },
      { type: 'phone', value: '(902) 315-3691', href: 'tel:+19023153691' },
      { type: 'text', value: '.', href: undefined },
    ],
  );
});

test('auto-linking does not turn years or unseparated numbers into phone links', () => {
  assert.equal(hasAutoLink('The 2026 collection has 1234567890 stitches.'), false);
  assert.deepEqual(autoLinkSegments(''), []);
});

test('phone hrefs normalise North American numbers', () => {
  assert.equal(telHref('902.315.3691'), 'tel:+19023153691');
  assert.equal(telHref('+1 902-315-3691'), 'tel:+19023153691');
  assert.equal(telHref('1 902 315 3691'), 'tel:+19023153691');
  assert.equal(telHref('555-0100'), 'tel:5550100');
});

test('canonical routes preserve the gallery rename and home shortcuts', () => {
  assert.equal(canonicalPageSlug(' /our-work/ '), 'gallery');
  assert.equal(canonicalPagePath('our-work'), '/gallery');
  assert.equal(canonicalPagePath('home'), '/');
  assert.equal(canonicalPagePath('   '), '/');
  assert.deepEqual(pageSlugCandidates('our-work'), ['gallery', 'our-work']);
  assert.deepEqual(pageSlugCandidates('about'), ['about']);
  assert.equal(projectPath('/custom-piece/'), '/gallery/custom-piece');
});

test('legacy gallery URLs are rewritten without touching other paths', () => {
  assert.equal(canonicalPublicHref('/our-work'), '/gallery');
  assert.equal(canonicalPublicHref('/our-work?from=old'), '/gallery?from=old');
  assert.equal(canonicalPublicHref('/our-work#piece'), '/gallery#piece');
  assert.equal(canonicalPublicHref('/our-workish'), '/our-workish');
  assert.equal(canonicalPublicHref('/contact'), '/contact');
});

test('safe hrefs allow site paths, anchors and supported protocols only', () => {
  assert.equal(safeHref(' /contact '), '/contact');
  assert.equal(safeHref('/our-work?x=1'), '/gallery?x=1');
  assert.equal(safeHref('#booking'), '#booking');
  assert.equal(safeHref('https://example.com/a'), 'https://example.com/a');
  assert.equal(safeHref('mailto:info@example.com'), 'mailto:info@example.com');
  assert.equal(safeHref('tel:+19023153691'), 'tel:+19023153691');
  assert.equal(safeHref('javascript:alert(1)'), null);
  assert.equal(safeHref('//evil.example.com'), null);
  assert.equal(safeHref(42), null);
});

test('legacy links normalise labels and unsafe values', () => {
  const link = legacyLink('/contact', '  Talk to us  ');
  assert.deepEqual(link, { href: '/contact', label: 'Talk to us', newTab: false });
  assert.equal(legacyLink('javascript:alert(1)'), null);
  assert.deepEqual(legacyCmsLink('/contact', 'Contact'), {
    type: 'external',
    url: '/contact',
    label: 'Contact',
  });
});

test('resolveLink handles page, service, project, Thread and external links', () => {
  assert.deepEqual(
    resolveLink({
      type: 'internal',
      internal: { relationTo: 'pages', value: { slug: 'our-work', title: 'Our Work' } },
    }),
    { href: '/gallery', label: 'Our Work', newTab: false },
  );
  assert.deepEqual(
    resolveLink({
      type: 'internal',
      internal: { relationTo: 'services', value: { slug: 'tailoring', title: 'Tailoring' } },
    }),
    { href: '/services/tailoring', label: 'Tailoring', newTab: false },
  );
  assert.deepEqual(
    resolveLink({
      type: 'internal',
      internal: { relationTo: 'projects', value: { slug: 'dress', title: 'Dress' } },
    }),
    { href: '/gallery/dress', label: 'Dress', newTab: false },
  );
  assert.deepEqual(
    resolveLink({
      type: 'internal',
      internal: { relationTo: 'newsletter', value: { slug: 'spring', title: 'Spring' } },
    }),
    { href: '/threads/spring', label: 'Spring', newTab: false },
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

test('resolveLink rejects disabled, malformed and unknown relationships', () => {
  assert.equal(resolveLink({ enabled: false, type: 'external', url: '/contact' }), null);
  assert.equal(resolveLink({ type: 'external', url: 'javascript:alert(1)' }), null);
  assert.equal(
    resolveLink({
      type: 'internal',
      internal: { relationTo: 'testimonials', value: { slug: 'review' } },
    }),
    null,
  );
  assert.equal(
    resolveLink({
      type: 'internal',
      internal: { relationTo: 'pages', value: 'not-populated' as never },
    }),
    null,
  );
  assert.equal(resolveLink(null), null);
});

test('Thread copy and Lexical labels are normalised', () => {
  assert.equal(normalizeThreadCopy('Read The Thread today'), 'Read Threads today');
  assert.equal(normalizeThreadCopy(null), '');
  assert.equal(linkLabelText('  The Thread  '), 'Threads');
  assert.equal(linkLabelText(textToLexical('The Thread')), 'Threads');
});

test('nested navigation links resolve from the item group', () => {
  assert.deepEqual(
    resolveItemLink({
      label: textToLexical('Contact'),
      link: { type: 'internal', internal: { relationTo: 'pages', value: { slug: 'contact' } } },
    }),
    { href: '/contact', label: 'Contact', newTab: false },
  );
  assert.deepEqual(
    resolveItemLink({ type: 'external', url: '/faq', label: textToLexical('FAQ') }),
    { href: '/faq', label: 'FAQ', newTab: false },
  );
});

test('optional page links infer enabled state for older content', () => {
  assert.deepEqual(normalizeOptionalLink({ type: 'external', url: '/contact' }), {
    type: 'external',
    url: '/contact',
    enabled: true,
  });
  assert.equal(normalizeOptionalLink(null), null);
  const disabled = { enabled: false, type: 'external' as const, url: '/contact' };
  assert.equal(normalizeOptionalLink(disabled), disabled);
});

test('page link toggles are applied to hero, CTA and card links', () => {
  const doc = {
    layout: [
      {
        blockType: 'hero',
        primaryLink: { type: 'external', url: '/contact' },
        secondaryLink: { type: 'external', url: '/faq' },
      },
      {
        blockType: 'cta',
        primaryLink: { enabled: false, type: 'external', url: '/gallery' },
      },
      {
        blockType: 'cardGrid',
        cards: [{ link: { type: 'external', url: '/services' } }, { title: 'No link' }],
      },
      { blockType: 'content', content: 'unchanged' },
    ],
  };

  const result = withPageLinkToggles(doc) as typeof doc;
  assert.equal((result.layout[0] as any).primaryLink.enabled, true);
  assert.equal((result.layout[0] as any).secondaryLink.enabled, true);
  assert.equal((result.layout[1] as any).primaryLink.enabled, false);
  assert.equal((result.layout[2] as any).cards[0].link.enabled, true);
  assert.equal((result.layout[2] as any).cards[1].link, undefined);
  assert.equal(result.layout[3], doc.layout[3]);
  assert.equal(withPageLinkToggles({ layout: null } as any).layout, null);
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

test('contact details prefer macros and fall back to company defaults', () => {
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
  assert.equal(fallback.email, 'info@yourseamstress.ca');
  assert.equal(fallback.phone, '902-315-3691');
  assert.equal(fallback.address, '44 Beach Grove Rd #3, Charlottetown, PE C1E 1Y5');
  assert.equal(fallback.hours, '9 AM to 8 PM daily, by appointment only');
  assert.equal(fallback.phoneHref, 'tel:+19023153691');
});

test('normalizeEmailAddress lowercases and trims only strings', () => {
  assert.equal(normalizeEmailAddress('  ADA@Example.CA '), 'ada@example.ca');
  assert.equal(normalizeEmailAddress(null), '');
  assert.equal(normalizeEmailAddress(123), '');
});

test('sitemap fallback only applies to the single sitemap route', () => {
  assert.equal(pageFallback(['sitemap']), SITEMAP_FALLBACK_PAGE);
  assert.equal(pageFallback(['sitemap', 'extra']), null);
  assert.equal(pageFallback(['about']), null);
  assert.equal(SITEMAP_FALLBACK_PAGE.layout[0].blockType, 'hero');
});

test('server URL and allowed origins come from NEXT_PUBLIC_SERVER_URL', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  try {
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca/';
    assert.equal(getServerSideURL(), 'https://yourseamstress.ca');
    const origins = getAllowedOrigins();
    assert.ok(origins.includes('https://yourseamstress.ca'));

    delete process.env.NEXT_PUBLIC_SERVER_URL;
    assert.match(getServerSideURL(), /^http:\/\/localhost:/);
  } finally {
    restoreEnv('NEXT_PUBLIC_SERVER_URL', previous);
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
