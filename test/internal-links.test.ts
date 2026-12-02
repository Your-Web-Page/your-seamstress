import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getLinkTargets,
  internalPath,
  normalizeCmsLinks,
  upgradeInternalLink,
} from '@your-web-page/yourweb-core/payload/seed/lib/internal-links';
import { coerceLexical } from '@your-web-page/yourweb-core/lib/lexical/text';

const seededRoutes = {
  projects: { label: 'Projects', singularLabel: 'Projects', pluralLabel: 'Projects', slug: 'projects' },
  posts: { label: 'Posts', singularLabel: 'Thread', pluralLabel: 'Posts', slug: 'posts' },
  services: { label: 'Services', singularLabel: 'Service', pluralLabel: 'Services', slug: 'services' },
  testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
  faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
};

function fakePayload({
  footer = {},
  navigation = {},
  posts = [],
  pages = [],
  projects = [],
  services = [],
  macros = [],
  routes = seededRoutes,
}: any = {}) {
  const updates: any[] = [];
  const globals: any[] = [];
  let pageDocs = pages;
  let postDocs = posts;
  let macroDocs = macros;

  const payload: any = {
    find: async ({ collection }: { collection: string }) => {
      switch (collection) {
        case 'pages':
          return { docs: pageDocs };
        case 'services':
          return { docs: services };
        case 'projects':
          return { docs: projects };
        case 'posts':
          return { docs: postDocs };
        case 'macros':
          return { docs: macroDocs };
        default:
          return { docs: [] };
      }
    },
    findGlobal: async ({ slug }: { slug: string }) => {
      if (slug === 'navigation') return navigation;
      if (slug === 'settings') return { contentRoutes: routes };
      return footer;
    },
    update: async (args: any) => {
      updates.push(args);
      if (args.collection === 'pages') pageDocs = pageDocs.map((page: any) => (page.id === args.id ? { ...page, ...args.data } : page));
      if (args.collection === 'posts') postDocs = postDocs.map((post: any) => (post.id === args.id ? { ...post, ...args.data } : post));
      if (args.collection === 'macros') macroDocs = macroDocs.map((macro: any) => (macro.id === args.id ? { ...macro, ...args.data } : macro));
      return args.data;
    },
    updateGlobal: async (args: any) => {
      globals.push(args);
      return args.data;
    },
  };

  return { payload, updates, globals };
}

function withPublicUrl<T>(url: string, run: () => T): T {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = url;
  try {
    return run();
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
}

const baseTargets = new Map([
  ['/contact', { relationTo: 'pages' as const, id: 'page-contact', path: '/contact' }],
  ['/about', { relationTo: 'pages' as const, id: 'page-about', path: '/about' }],
  ['/projects', { relationTo: 'pages' as const, id: 'page-projects', path: '/projects' }],
  ['/services/tailoring', { relationTo: 'services' as const, id: 'service-tailoring', path: '/services/tailoring' }],
  ['/projects/dress', { relationTo: 'projects' as const, id: 'project-dress', path: '/projects/dress' }],
  ['/posts/spring', { relationTo: 'posts' as const, id: 'post-spring', path: '/posts/spring' }],
]);

test('internalPath normalises site links and rejects external or unsafe links', () => {
  withPublicUrl('https://yourseamstress.ca', () => {
    assert.equal(internalPath('/contact?from=home#form'), '/contact');
    assert.equal(internalPath('https://yourseamstress.ca/about/'), '/about');
    assert.equal(internalPath('https://www.yourseamstress.ca/projects/dress'), '/projects/dress');
    assert.equal(internalPath('http://yourseamstress.ca/projects/dress'), '/projects/dress');
    assert.equal(internalPath('/home'), '/');
    assert.equal(internalPath('/projects'), '/projects');
    assert.equal(internalPath('https://example.com/about'), null);
    assert.equal(internalPath('//evil.example.com/about'), null);
    assert.equal(internalPath('about'), null);
    assert.equal(internalPath(null), null);
  });
});

test('internalPath follows the configured public URL instead of a hardcoded host', () => {
  withPublicUrl('https://example.com', () => {
    assert.equal(internalPath('https://example.com/about'), '/about');
    assert.equal(internalPath('https://yourseamstress.ca/about'), null);
  });
});

test('upgradeInternalLink rewrites known external paths into relationships', () => {
  withPublicUrl('https://yourseamstress.ca', () => {
    const result = upgradeInternalLink(
      { type: 'external', url: 'https://yourseamstress.ca/contact?x=1', newTab: true },
      baseTargets,
    );
    assert.deepEqual(result.target, {
      relationTo: 'pages',
      id: 'page-contact',
      path: '/contact',
    });
    assert.deepEqual(result.link, {
      type: 'internal',
      internal: { relationTo: 'pages', value: 'page-contact' },
      url: null,
      enabled: true,
      newTab: true,
    });
  });
});

test('upgradeInternalLink leaves unknown or already-internal links alone', () => {
  const unknown = { type: 'external', url: 'https://example.com/contact' };
  assert.equal(upgradeInternalLink(unknown, baseTargets).link, unknown);

  const internal = { type: 'internal', internal: { relationTo: 'pages', value: 'page-contact' } };
  assert.equal(upgradeInternalLink(internal, baseTargets).link, internal);
  assert.equal(upgradeInternalLink(null, baseTargets).link, null);
});

test('getLinkTargets indexes pages, services, projects and Posts', async () => {
  const { payload } = fakePayload({
    pages: [{ id: 1, slug: 'home' }, { id: 2, slug: 'projects' }, { id: 3, slug: 'contact' }],
    services: [{ id: 4, slug: 'tailoring' }],
    projects: [{ id: 5, slug: 'dress' }],
    posts: [{ id: 6, slug: 'spring' }],
  });

  const targets = await getLinkTargets(payload);
  assert.deepEqual(targets.get('/'), { relationTo: 'pages', id: '1', path: '/' });
  // The page is served at the Settings slug, and its stored slug still resolves.
  assert.deepEqual(targets.get('/projects'), { relationTo: 'pages', id: '2', path: '/projects' });
  assert.deepEqual(targets.get('/projects'), { relationTo: 'pages', id: '2', path: '/projects' });
  assert.deepEqual(targets.get('/services/tailoring'), {
    relationTo: 'services',
    id: '4',
    path: '/services/tailoring',
  });
  assert.deepEqual(targets.get('/projects/dress'), {
    relationTo: 'projects',
    id: '5',
    path: '/projects/dress',
  });
  assert.deepEqual(targets.get('/projects/dress'), {
    relationTo: 'projects',
    id: '5',
    path: '/projects/dress',
  });
  assert.deepEqual(targets.get('/posts/spring'), {
    relationTo: 'posts',
    id: '6',
    path: '/posts/spring',
  });
  assert.deepEqual(targets.get('/posts/spring'), {
    relationTo: 'posts',
    id: '6',
    path: '/posts/spring',
  });
});

test('normalizeCmsLinks turns the review secondary link into a Page relationship', async () => {
  const { payload, updates } = fakePayload({
    pages: [
      { id: 'page-contact', slug: 'contact' },
      {
        id: 'page-home',
        title: 'Home',
        layout: [
          {
            blockType: 'reviewInvite',
            links: [
              { link: { type: 'external', url: 'https://example.com/reviews', label: 'Google' } },
            ],
            secondaryLink: {
              enabled: true,
              type: 'external',
              url: '/contact',
              label: 'Book another appointment',
            },
          },
        ],
      },
    ],
  });

  const report = await normalizeCmsLinks(payload, { apply: true });
  assert.equal(report.changes.length, 1);
  assert.equal(report.changes[0].collection, 'pages');
  assert.equal(report.changes[0].where, 'Home · layout[0].secondaryLink');
  assert.deepEqual(
    {
      from: report.changes[0].from,
      to: report.changes[0].to,
      relationTo: report.changes[0].relationTo,
      id: report.changes[0].id,
    },
    { from: '/contact', to: '/contact', relationTo: 'pages', id: 'page-contact' },
  );

  const pageUpdate = updates.find((item) => item.collection === 'pages');
  const review = pageUpdate.data.layout[0];
  assert.equal(review.secondaryLink.type, 'internal');
  assert.deepEqual(review.secondaryLink.internal, {
    relationTo: 'pages',
    value: 'page-contact',
  });
  assert.equal(review.links[0].link.type, 'external');
});

test('normalizeCmsLinks reads Lexical URLs and skips Macro-backed URLs', async () => {
  const { payload } = fakePayload({
    pages: [
      { id: 'page-home', slug: 'home' },
      { id: 'page-contact', slug: 'contact' },
      {
        id: 'page-1',
        title: 'Home',
        layout: [
          {
            blockType: 'hero',
            primaryLink: { type: 'external', url: coerceLexical('/contact') },
            secondaryLink: {
              type: 'external',
              url: {
                root: {
                  type: 'root',
                  children: [
                    { type: 'inlineBlock', fields: { blockType: 'macro', macro: 'macro-1' } },
                  ],
                },
              },
            },
          },
        ],
      },
    ],
  });

  const report = await normalizeCmsLinks(payload);
  assert.deepEqual(
    report.changes.map(({ from, to }) => ({ from, to })),
    [{ from: '/contact', to: '/contact' }],
  );
});

test('normalizeCmsLinks reports every link location without writing in audit mode', async () => {
  const { payload, updates, globals } = fakePayload({
    pages: [
      { id: 'page-home', slug: 'home' },
      { id: 'page-contact', slug: 'contact' },
      { id: 'page-about', slug: 'about' },
      { id: 'page-projects', slug: 'projects' },
      {
        id: 'page-1',
        title: 'Home',
        layout: [
          {
            blockType: 'hero',
            primaryLink: { type: 'external', url: '/contact' },
            secondaryLink: { type: 'external', url: '/faqs' },
          },
          {
            blockType: 'cta',
            primaryLink: { type: 'external', url: '/services/tailoring' },
          },
          {
            blockType: 'cardGrid',
            cards: [{ link: { type: 'external', url: '/projects/dress' } }],
          },
        ],
      },
    ],
    navigation: {
      items: [
        { link: { type: 'external', url: '/about' }, children: [{ link: { type: 'external', url: '/contact' } }] },
      ],
      ctaLink: { type: 'external', url: '/projects' },
    },
    footer: {
      tagline: 'Footer',
      columns: [{ label: 'Explore', items: [{ link: { type: 'external', url: '/posts/spring' } }] }],
      bottomLinks: [{ link: { type: 'external', url: '/posts/spring' } }],
    },
    services: [{ id: 'service-tailoring', slug: 'tailoring' }],
    projects: [{ id: 'project-dress', slug: 'dress' }],
    posts: [
      {
        id: 'post-1',
        slug: 'spring',
        title: 'Spring',
        content: {
          root: {
            children: [
              {
                type: 'block',
                fields: {
                  blockType: 'linkBlock',
                  link: { type: 'external', url: '/contact' },
                },
              },
            ],
          },
        },
      },
    ],
  });

  const report = await normalizeCmsLinks(payload);
  assert.ok(report.scanned >= 9);
  assert.deepEqual(
    report.changes.map(({ collection, from, to }) => ({ collection, from, to })),
    [
      { collection: 'pages', from: '/contact', to: '/contact' },
      { collection: 'pages', from: '/services/tailoring', to: '/services/tailoring' },
      { collection: 'pages', from: '/projects/dress', to: '/projects/dress' },
      { collection: 'navigation', from: '/about', to: '/about' },
      { collection: 'navigation', from: '/contact', to: '/contact' },
      { collection: 'navigation', from: '/projects', to: '/projects' },
      { collection: 'footer', from: '/posts/spring', to: '/posts/spring' },
      { collection: 'footer', from: '/posts/spring', to: '/posts/spring' },
      { collection: 'posts', from: '/contact', to: '/contact' },
    ],
  );
  assert.equal(updates.length, 0);
  assert.equal(globals.length, 0);
});

test('normalizeCmsLinks applies page, global and Post updates when requested', async () => {
  const { payload, updates, globals } = fakePayload({
    pages: [
      { id: 'page-home', slug: 'home' },
      { id: 'page-contact', slug: 'contact' },
      { id: 'page-about', slug: 'about' },
      {
        id: 'page-1',
        title: 'Home',
        layout: [{ blockType: 'hero', primaryLink: { type: 'external', url: '/contact' } }],
      },
    ],
    navigation: {
      items: [{ link: { type: 'external', url: '/about' } }],
    },
    footer: {
      tagline: 'Footer',
      columns: [{ label: 'Explore', items: [{ link: { type: 'external', url: '/posts/spring' } }] }],
      bottomLinks: [],
    },
    services: [{ id: 'service-tailoring', slug: 'tailoring' }],
    posts: [
      {
        id: 'post-1',
        slug: 'spring',
        title: 'Spring',
        content: {
          root: {
            children: [
              {
                type: 'block',
                fields: { blockType: 'linkBlock', link: { type: 'external', url: '/services/tailoring' } },
              },
            ],
          },
        },
      },
    ],
  });

  const report = await normalizeCmsLinks(payload, { apply: true });
  assert.equal(report.changes.length, 4);
  assert.equal(updates.length, 2);
  assert.equal(globals.length, 2);

  const pageUpdate = updates.find((item) => item.collection === 'pages');
  assert.equal(pageUpdate.id, 'page-1');
  assert.equal(pageUpdate.data.layout[0].primaryLink.type, 'internal');

  const postUpdate = updates.find((item) => item.collection === 'posts');
  assert.equal(postUpdate.data.content.root.children[0].fields.link.type, 'internal');

  assert.equal(globals[0].slug, 'navigation');
  assert.equal(globals[1].slug, 'footer');
});

test('normalizeCmsLinks publishes a seeded macro link as a Page relationship', async () => {
  const { payload, updates } = fakePayload({
    pages: [{ id: 'page-contact', slug: 'contact' }],
    macros: [
      {
        id: 'macro-contact',
        key: 'contact-page',
        title: 'Contact Page',
        value: 'contact page',
        link: { type: 'external', url: '/contact', newTab: false },
      },
    ],
  });

  const report = await normalizeCmsLinks(payload, { apply: true });

  const update = updates.find((entry) => entry.collection === 'macros');
  assert.ok(update, 'the macro should be updated');
  assert.equal(update.id, 'macro-contact');
  assert.deepEqual(update.data.link, {
    type: 'internal',
    internal: { relationTo: 'pages', value: 'page-contact' },
    url: null,
    enabled: true,
    newTab: false,
  });
  assert.deepEqual(
    report.changes.find((change) => change.collection === 'macros'),
    {
      collection: 'macros',
      where: 'Macro · Contact Page',
      from: '/contact',
      to: '/contact',
      relationTo: 'pages',
      id: 'page-contact',
    },
  );
});
