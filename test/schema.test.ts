import assert from 'node:assert/strict';
import test from 'node:test';
import {
  articleNode,
  breadcrumbNode,
  faqNode,
  faqQuestions,
  itemListNode,
  organizationId,
  organizationNode,
  projectNode,
  serviceNode,
  webPageNode,
  websiteId,
  websiteNode,
} from '@abdulmalik813/yourweb-core/lib/schema';
import type { PostEntry } from '@abdulmalik813/yourweb-core/lib/cms/types';

const settings = {
  brand: 'Example Studio',
  domain: 'example.com',
  email: 'INFO@EXAMPLE.COM',
  schemaTelephone: '+19025550100',
  priceRange: '$$',
  legal: {
    entity: 'Example Studio Ltd.',
    tradeNameStatement: 'Tailoring and embroidery in Charlottetown, PEI.',
  },
  meta: {
    description: 'A tailoring and embroidery studio.',
    image: { url: '/logo.png' },
  },
  contentRoutes: {
    projects: { label: 'Projects', slug: 'projects' },
    posts: { label: 'Posts', slug: 'posts' },
    services: { label: 'Services', slug: 'services' },
    testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
    faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
  },
  location: {
    streetNumber: '44',
    streetAddress: 'Beach Grove Rd #3',
    city: 'Charlottetown',
    province: 'Prince Edward Island',
    provinceCode: 'PE',
    postalCode: 'C1E 1Y5',
    country: 'Canada',
    countryCode: 'CA',
  },
  areaServed: [{ label: 'Prince Edward Island' }, { label: 'Canada' }],
  social: {
    linkedin: 'https://www.linkedin.com/company/example',
    instagram: 'javascript:alert(1)',
  },
};

const post: PostEntry & { updatedAt?: string } = {
  id: 'post-1',
  slug: 'spring-notes',
  title: 'Spring notes',
  author: { name: 'Ada Writer' },
  image: null,
  excerpt: 'A short guide.',
  category: 'Guide',
  tags: ['Planning', 'Spring'],
  publishDate: 'Nov 22, 2026',
  isoDate: '2026-11-22',
  readTime: 4,
  updatedAt: '2026-11-23T12:30:00.000Z',
};

test('organization and website identifiers use the configured base URL', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    assert.equal(organizationId(), 'https://example.com/#organization');
    assert.equal(websiteId(), 'https://example.com/#website');
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('organization node includes contact, location, social and service data', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const node = organizationNode(settings, {
      services: [
        {
          id: '1',
          slug: 'tailoring',
          title: 'Tailoring',
          short: 'Made to measure.',
          intro: '',
          image: null,
          overview: [],
          included: [],
          forWho: [],
          steps: [],
        },
      ],
    });

    assert.deepEqual(node['@type'], ['Organization', 'ProfessionalService']);
    assert.equal(node.name, 'Example Studio');
    assert.equal(node.legalName, 'Example Studio Ltd.');
    assert.equal(node.email, 'info@example.com');
    assert.equal(node.telephone, '+19025550100');
    assert.equal(node.url, 'https://example.com');
    assert.equal((node.logo as any).url, 'https://example.com/logo.png');
    assert.equal((node.address as any).addressLocality, 'Charlottetown');
    assert.equal((node.address as any).addressRegion, 'PE');
    assert.equal((node.contactPoint as any).contactType, 'customer service');
    assert.deepEqual((node.contactPoint as any).areaServed, [
      'Prince Edward Island',
      'Canada',
    ]);
    assert.equal((node.hasOfferCatalog as any).itemListElement[0].itemOffered.name, 'Tailoring');
    assert.ok((node.sameAs as string[]).includes('https://www.linkedin.com/company/example'));
    assert.ok(!(node.sameAs as string[]).some((url) => url.startsWith('javascript:')));
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('website node links back to the organization and carries the description', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const node = websiteNode(settings);
    assert.equal(node['@type'], 'WebSite');
    assert.equal(node.name, 'Example Studio');
    assert.equal(node.description, 'A tailoring and embroidery studio.');
    assert.deepEqual(node.publisher, { '@id': 'https://example.com/#organization' });
    assert.deepEqual(node.copyrightHolder, { '@id': 'https://example.com/#organization' });
    assert.equal(node.inLanguage, 'en-CA');
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('web page node includes breadcrumbs, dates, keywords and main entity', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const node = webPageNode({
      path: '/about',
      title: 'About',
      description: 'About the studio.',
      image: 'https://example.com/about.jpg',
      type: 'AboutPage',
      datePublished: '2026-01-01T00:00:00.000Z',
      dateModified: '2026-02-01T00:00:00.000Z',
      breadcrumb: true,
      keywords: ['tailoring', 'embroidery'],
      mainEntity: { '@type': 'Organization', name: 'Example Studio' },
    });

    assert.equal(node['@type'], 'AboutPage');
    assert.equal(node['@id'], 'https://example.com/about#seamstress');
    assert.equal(node.url, 'https://example.com/about');
    assert.equal(node.name, 'About');
    assert.equal((node.primaryImageOfPage as any).url, 'https://example.com/about.jpg');
    assert.deepEqual(node.breadcrumb, { '@id': 'https://example.com/about#breadcrumb' });
    assert.equal(node.keywords, 'tailoring, embroidery');
    assert.deepEqual(node.mainEntity, { '@type': 'Organization', name: 'Example Studio' });
    assert.equal(node.datePublished, '2026-01-01T00:00:00.000Z');
    assert.equal(node.dateModified, '2026-02-01T00:00:00.000Z');
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('breadcrumb node numbers items and gives the final item its own URL', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const node = breadcrumbNode(
      [{ label: 'Home', href: '/' }, { label: 'About' }, { label: 'Team', href: '/about/team' }],
      '/about',
    );
    const items = node.itemListElement as any[];

    assert.equal(items.length, 3);
    assert.equal(items[0].position, 1);
    assert.equal(items[0].item, 'https://example.com');
    assert.equal(items[1].item, undefined);
    assert.equal(items[2].item, 'https://example.com/about/team');
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('article node maps Post metadata, author and publisher', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const node = articleNode({
      entry: post,
      settings,
      path: '/posts/spring-notes',
    });

    assert.equal(node['@type'], 'NewsArticle');
    assert.equal(node.headline, 'Spring notes');
    assert.equal(node.description, 'A short guide.');
    assert.equal(node.articleSection, 'Guide');
    assert.equal(node.keywords, 'Planning, Spring');
    assert.equal(node.datePublished, '2026-11-22T13:00:00.000Z');
    assert.equal(node.dateModified, '2026-11-23T12:30:00.000Z');
    assert.deepEqual(node.image, ['https://example.com/og-default.jpg']);
    assert.deepEqual(node.author, { '@type': 'Person', name: 'Ada Writer' });
    assert.equal((node.publisher as any).name, 'Example Studio');
    assert.equal((node.publisher as any).logo.url, 'https://example.com/logo.png');
    assert.equal(node.isAccessibleForFree, true);
    assert.equal(node.inLanguage, 'en-CA');
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('unattributed articles use the organization as author', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const node = articleNode({
      entry: { ...post, author: undefined },
      settings,
      path: '/posts/spring-notes',
    });
    assert.equal((node.author as any)['@type'], 'Organization');
    assert.equal((node.author as any).name, 'Example Studio');
    assert.equal((node.author as any).url, 'https://example.com');
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('service node includes its offer catalog and provider', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const node = serviceNode(
      {
        id: '1',
        slug: 'tailoring',
        title: 'Tailoring',
        image: { url: '/tailoring.jpg', alt: 'Tailoring', sizes: { og: { url: '/tailoring-og.jpg' } } },
        short: 'Made to measure.',
        intro: '',
        overview: [],
        included: ['Fittings', 'Alterations'],
        forWho: [],
        steps: [],
      },
      '/services/tailoring',
    );

    assert.equal(node['@type'], 'Service');
    assert.equal(node.name, 'Tailoring');
    assert.equal(node.description, 'Made to measure.');
    assert.equal(node.image, 'https://example.com/tailoring-og.jpg');
    assert.deepEqual(node.provider, { '@id': 'https://example.com/#organization' });
    assert.equal((node.hasOfferCatalog as any).itemListElement[1].itemOffered.name, 'Alterations');
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('project node includes genre, keywords and modification date', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const node = projectNode(
      {
        id: '2',
        slug: 'dress',
        title: 'Dress',
        type: 'Tailoring',
        tags: ['Bridal', 'Custom'],
        image: null,
        role: 'Maker',
        summary: 'A custom dress.',
        challenge: '',
        approach: '',
        outcomes: [],
        updatedAt: '2026-03-04T05:06:07.000Z',
      },
      '/projects/dress',
    );

    assert.equal(node['@type'], 'CreativeWork');
    assert.equal(node.genre, 'Tailoring');
    assert.equal(node.keywords, 'Bridal, Custom');
    assert.equal(node.dateModified, '2026-03-04T05:06:07.000Z');
    assert.equal(node.url, 'https://example.com/projects/dress');
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('FAQ nodes expose questions and optional page context', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const items = [
      { id: '1', docId: '1', question: 'Do you ship?', answer: 'Yes.' },
      { id: '2', docId: '2', question: 'How long?', answer: 'Two weeks.' },
    ];
    const questions = faqQuestions(items);
    assert.equal(questions.length, 2);
    assert.deepEqual(questions[0], {
      '@type': 'Question',
      name: 'Do you ship?',
      acceptedAnswer: { '@type': 'Answer', text: 'Yes.' },
    });

    const standalone = faqNode(items);
    assert.equal(standalone['@type'], 'FAQPage');
    assert.equal(standalone['@id'], undefined);

    const contextual = faqNode(items, '/faq');
    assert.equal(contextual['@id'], 'https://example.com/faq#faq');
    assert.deepEqual(contextual.isPartOf, { '@id': 'https://example.com/faq#seamstress' });
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('item list nodes preserve order and build absolute item URLs', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com';

  try {
    const node = itemListNode({
      name: 'Posts',
      path: '/posts/',
      items: [
        { title: 'One', slug: 'one' },
        { title: 'Two', slug: 'two' },
      ],
    });
    const items = node.itemListElement as any[];

    assert.equal(node.numberOfItems, 2);
    assert.equal(node.itemListOrder, 'https://schema.org/ItemListOrderAscending');
    assert.deepEqual(
      items.map((item) => [item.position, item.name, item.url]),
      [
        [1, 'One', 'https://example.com/posts/one'],
        [2, 'Two', 'https://example.com/posts/two'],
      ],
    );
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});
