import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONTENT_SECTION_KEYS,
  DEFAULT_CONTENT_ROUTES,
  cleanSectionSlug,
  contentRoutes,
  contentRoutesWithDefaults,
  disabledSectionForPath,
  newsSitemapPath,
  publicPagePath,
  reservedSectionSlugs,
  sectionForSegment,
  sectionPath,
  sectionSitemapPath,
  validateSectionSlug,
} from '@abdulmalik813/yourweb-core/lib/routing/content-routes';
import { resolveLink } from '@abdulmalik813/yourweb-core/lib/routing/links';
import { seedSettings } from '@/content/seed/globals';

const custom = contentRoutes({
  contentRoutes: {
    projects: { label: 'Portfolio', singularLabel: 'Piece', pluralLabel: 'Pieces', slug: 'portfolio' },
    posts: { label: 'Journal', singularLabel: 'Note', pluralLabel: 'Journal', slug: 'journal' },
    services: { label: 'Offerings', singularLabel: 'Offering', pluralLabel: 'Offerings', slug: 'offerings' },
    testimonials: { label: 'Kind Words', singularLabel: 'Review', pluralLabel: 'Kind Words', slug: 'kind-words' },
    faqs: { label: 'Questions', singularLabel: 'FAQ', pluralLabel: 'FAQ', slug: 'questions' },
  },
});

const shop = contentRoutes({
  contentRoutes: {
    projects: { label: 'Projects', singularLabel: 'Project', pluralLabel: 'Projects', slug: 'projects' },
    posts: { label: 'Posts', singularLabel: 'Post', pluralLabel: 'Posts', slug: 'posts' },
    services: { label: 'Services', singularLabel: 'Service', pluralLabel: 'Services', slug: 'services' },
    testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
    faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
  },
});

test('content routes require every Settings value and never fall back', () => {
  assert.throws(() => contentRoutes(undefined), /Sections are required/);
  assert.throws(() => contentRoutes({}), /Sections are required/);
  assert.throws(
    () =>
      contentRoutes({
        contentRoutes: {
          projects: { label: 'Projects', slug: 'projects' },
          posts: { label: 'Posts', slug: 'posts' },
          testimonials: { label: 'Testimonials', slug: 'testimonials' },
          faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
        },
      }),
    /services.*Slug is required/,
  );
  assert.throws(
    () =>
      contentRoutes({
        contentRoutes: {
          projects: { label: 'Projects', slug: 'projects' },
          posts: { label: 'Posts', slug: 'posts' },
          services: { label: '', slug: 'services' },
          testimonials: { label: 'Testimonials', slug: 'testimonials' },
          faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
        },
      }),
    /services.*Label is required/,
  );
  assert.throws(
    () =>
      contentRoutes({
        contentRoutes: {
          projects: { label: 'Projects', slug: 'Projects' },
          posts: { label: 'Posts', slug: 'posts' },
          services: { label: 'Services', slug: 'services' },
          testimonials: { label: 'Testimonials', slug: 'testimonials' },
          faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
        },
      }),
    /lowercase path segment/,
  );
});

test('missing section routes fall back to the seeded public paths', () => {
  assert.deepEqual(contentRoutesWithDefaults(null), DEFAULT_CONTENT_ROUTES);
  assert.deepEqual(contentRoutesWithDefaults({}), DEFAULT_CONTENT_ROUTES);

  assert.deepEqual(
    contentRoutesWithDefaults({
      contentRoutes: {
        posts: { label: 'Journal', slug: 'journal' },
      },
    }),
    {
      projects: DEFAULT_CONTENT_ROUTES.projects,
      posts: {
        ...DEFAULT_CONTENT_ROUTES.posts,
        label: 'Journal',
        slug: 'journal',
      },
      services: DEFAULT_CONTENT_ROUTES.services,
      testimonials: DEFAULT_CONTENT_ROUTES.testimonials,
      faqs: DEFAULT_CONTENT_ROUTES.faqs,
    },
  );

  assert.throws(
    () =>
      contentRoutesWithDefaults({
        contentRoutes: {
          projects: { label: 'Projects', slug: 'Projects' },
        },
      }),
    /lowercase path segment/,
  );
});

test('content routes read labels, plurals and slugs from Settings', () => {
  assert.deepEqual(custom, {
    projects: { enabled: true, label: 'Portfolio', singularLabel: 'Piece', pluralLabel: 'Pieces', slug: 'portfolio' },
    posts: { enabled: true, label: 'Journal', singularLabel: 'Note', pluralLabel: 'Journal', slug: 'journal' },
    services: { enabled: true, label: 'Offerings', singularLabel: 'Offering', pluralLabel: 'Offerings', slug: 'offerings' },
    testimonials: { enabled: true, label: 'Kind Words', singularLabel: 'Review', pluralLabel: 'Kind Words', slug: 'kind-words' },
    faqs: { enabled: true, label: 'Questions', singularLabel: 'FAQ', pluralLabel: 'FAQ', slug: 'questions' },
  });
  assert.equal(sectionPath('projects', custom), '/portfolio');
  assert.equal(sectionPath('posts', custom, '/spring-notes/'), '/journal/spring-notes');
  assert.equal(sectionPath('services', custom, '/tailoring/'), '/offerings/tailoring');
  assert.equal(sectionPath('testimonials', custom), '/kind-words');
});

test('each section switch turns off only its own section', () => {
  const configured = {
    projects: { label: 'Projects', slug: 'projects', enabled: false },
    posts: { label: 'Posts', slug: 'posts', enabled: false },
    services: { label: 'Services', slug: 'services', enabled: false },
    testimonials: { label: 'Testimonials', slug: 'testimonials', enabled: false },
    faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq', enabled: false },
  };
  const off = contentRoutes({ contentRoutes: configured });
  for (const section of CONTENT_SECTION_KEYS) {
    assert.equal(off[section].enabled, false, `${section} switch`);
    // The route itself is kept so turning the section back on restores it.
    assert.equal(off[section].slug, section === 'faqs' ? 'faq' : section);
  }

  const mixed = contentRoutes({
    contentRoutes: {
      ...configured,
      projects: { label: 'Projects', slug: 'projects', enabled: true },
    },
  });
  assert.equal(mixed.projects.enabled, true);
  assert.equal(mixed.posts.enabled, false);
  assert.equal(mixed.services.enabled, false);
  assert.equal(mixed.testimonials.enabled, false);

  const missing = contentRoutes({
    contentRoutes: {
      projects: { label: 'Projects', slug: 'projects' },
      posts: { label: 'Posts', slug: 'posts' },
      services: { label: 'Services', slug: 'services' },
      testimonials: { label: 'Testimonials', slug: 'testimonials' },
      faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
    },
  });
  for (const section of CONTENT_SECTION_KEYS) {
    assert.equal(missing[section].enabled, true, `${section} missing switch counts as on`);
  }

  // The old single Posts switch still works until the Settings migration runs.
  const legacyOff = contentRoutes({
    contentRoutes: {
      ...shop,
      posts: { ...shop.posts, enabled: undefined },
    },
    postsEnabled: false,
  });
  assert.equal(legacyOff.posts.enabled, false);
  assert.equal(legacyOff.projects.enabled, true);
  assert.equal(legacyOff.testimonials.enabled, true);

  // Once the per-section switch is saved, it wins over the stale legacy flag.
  const legacyOn = contentRoutes({
    contentRoutes: {
      ...shop,
      posts: { ...shop.posts, enabled: true },
    },
    postsEnabled: false,
  });
  assert.equal(legacyOn.posts.enabled, true);
});

test('disabled section paths are matched by path and ignore external URLs', () => {
  const off = contentRoutes({
    contentRoutes: {
      projects: { label: 'Projects', slug: 'projects' },
      posts: { label: 'Posts', slug: 'posts' },
      services: { label: 'Services', slug: 'services' },
      testimonials: { label: 'Testimonials', slug: 'testimonials', enabled: false },
      faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
    },
  });

  assert.equal(disabledSectionForPath('/testimonials', off), 'testimonials');
  assert.equal(disabledSectionForPath('/testimonials/', off), 'testimonials');
  assert.equal(disabledSectionForPath('/testimonials?page=2', off), 'testimonials');
  assert.equal(disabledSectionForPath('/projects', off), null);
  assert.equal(disabledSectionForPath('/', off), null);
  assert.equal(disabledSectionForPath('https://yourseamstress.ca/testimonials', off), null);
  assert.equal(disabledSectionForPath('//yourseamstress.ca/testimonials', off), null);
});

test('sitemap URLs are named from the configured section slugs', () => {
  assert.equal(sectionSitemapPath('projects', custom), '/portfolio-sitemap.xml');
  assert.equal(sectionSitemapPath('posts', custom), '/journal-sitemap.xml');
  assert.equal(sectionSitemapPath('services', custom), '/offerings-sitemap.xml');
  assert.equal(sectionSitemapPath('testimonials', custom), '/kind-words-sitemap.xml');
  assert.equal(sectionSitemapPath('faqs', custom), '/questions-sitemap.xml');
  assert.equal(newsSitemapPath(custom), '/journal-news-sitemap.xml');

  assert.equal(sectionSitemapPath('posts', shop), '/posts-sitemap.xml');
  assert.equal(newsSitemapPath(shop), '/posts-news-sitemap.xml');
});

test('section slugs are normalised and reserved routes are rejected', () => {
  assert.equal(cleanSectionSlug('  Custom Section! '), 'custom-section');
  assert.equal(cleanSectionSlug('///'), '');
  assert.equal(validateSectionSlug('portfolio'), true);
  assert.equal(validateSectionSlug('Portfolio'), true);
  assert.match(String(validateSectionSlug('')), /Enter a slug/);
  assert.match(String(validateSectionSlug('our section!')), /lowercase/);
  assert.match(String(validateSectionSlug('services')), /already used/);
  assert.match(String(validateSectionSlug('projects')), /already used/);
  assert.match(String(validateSectionSlug('posts')), /already used/);
  assert.match(String(validateSectionSlug('testimonials')), /already used/);
  assert.equal(validateSectionSlug('projects', ['projects']), true);
  assert.equal(validateSectionSlug('posts', ['posts']), true);
  assert.equal(validateSectionSlug('services', ['services']), true);
  assert.equal(validateSectionSlug('testimonials', ['testimonials']), true);
  // The FAQs section's own default slug is /faq, which is also reserved as a
  // legacy route, so Settings whitelists it for that section only.
  assert.match(String(validateSectionSlug('faq')), /already used/);
  assert.equal(
    validateSectionSlug('faq', ['faqs', DEFAULT_CONTENT_ROUTES.faqs.slug]),
    true,
  );
});

test('reserved section slugs include configured and derived sitemap routes', () => {
  const reserved = reservedSectionSlugs(custom);
  assert.ok(reserved.has('portfolio'));
  assert.ok(reserved.has('portfolio-sitemap.xml'));
  assert.ok(reserved.has('kind-words'));
  assert.ok(reserved.has('questions'));
  assert.ok(reserved.has('journal-news-sitemap.xml'));
  assert.ok(reserved.has('sitemaps'));
  assert.match(String(validateSectionSlug('portfolio', [], custom)), /already used/);
  assert.match(String(validateSectionSlug('kind-words', [], custom)), /already used/);
  assert.equal(validateSectionSlug('portfolio', ['portfolio'], custom), true);
  assert.equal(validateSectionSlug('new-section', [], custom), true);
});

test('duplicate Settings slugs are rejected instead of being auto-renamed', () => {
  assert.throws(
    () =>
      contentRoutes({
        contentRoutes: {
          projects: { label: 'Projects', slug: 'stories' },
          posts: { label: 'Posts', slug: 'stories' },
          services: { label: 'Services', slug: 'services' },
          testimonials: { label: 'Testimonials', slug: 'testimonials' },
          faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
        },
      }),
    /Slugs must be unique/,
  );
});

test('configured section URLs map to their section keys', () => {
  assert.equal(sectionForSegment('portfolio', custom), 'projects');
  assert.equal(sectionForSegment('journal', custom), 'posts');
  assert.equal(sectionForSegment('projects', custom), null);
  assert.equal(sectionForSegment('posts', custom), null);
  assert.equal(sectionForSegment('offerings', custom), 'services');
  assert.equal(sectionForSegment('services', custom), null);
  assert.equal(sectionForSegment('kind-words', custom), 'testimonials');
  assert.equal(sectionForSegment('testimonials', custom), null);
  assert.equal(sectionForSegment('questions', custom), 'faqs');
  assert.equal(sectionForSegment('faq', custom), null);
  assert.equal(sectionForSegment('contact', custom), null);
});

test('the seed configures a complete, unique content route for every section', async () => {
  const updates: any[] = [];
  const payload: any = {
    updateGlobal: async (args: any) => {
      updates.push(args);
      return args.data;
    },
  };
  await seedSettings(payload);

  const routes = contentRoutes(updates[0].data);
  const routeValues = Object.values(routes);
  assert.equal(new Set(routeValues.map((route) => route.slug)).size, routeValues.length);
  assert.deepEqual(Object.keys(routes), [...CONTENT_SECTION_KEYS]);

  for (const section of CONTENT_SECTION_KEYS) {
    const route = routes[section];
    assert.ok(route.label.trim(), `${section} label`);
    assert.ok(route.singularLabel.trim(), `${section} singular label`);
    assert.ok(route.pluralLabel.trim(), `${section} plural label`);
    assert.equal(route.enabled, true);
    assert.equal(sectionForSegment(route.slug, routes), section);
    assert.equal(sectionPath(section, routes), `/${route.slug}`);
    assert.equal(sectionSitemapPath(section, routes), `/${route.slug}-sitemap.xml`);
  }

  assert.equal(newsSitemapPath(routes), `/${routes.posts.slug}-news-sitemap.xml`);
});

test('ordinary pages resolve to their own public paths', () => {
  assert.equal(publicPagePath('about'), '/about');
  assert.equal(publicPagePath('about/team'), '/about/team');
  assert.equal(publicPagePath('home'), '/');
  assert.equal(publicPagePath(''), '/');
});

test('links use the configured paths and section labels', () => {
  assert.deepEqual(
    resolveLink({ type: 'section', section: 'projects' }, '', custom),
    { href: '/portfolio', label: 'Portfolio', newTab: false },
  );
  assert.deepEqual(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'projects', value: { slug: 'dress', title: 'Dress' } },
      },
      '',
      custom,
    ),
    { href: '/portfolio/dress', label: 'Dress', newTab: false },
  );
  assert.deepEqual(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'posts', value: { slug: 'spring', title: 'Spring' } },
      },
      '',
      custom,
    ),
    { href: '/journal/spring', label: 'Spring', newTab: false },
  );
  assert.deepEqual(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'services', value: { slug: 'tailoring', title: 'Tailoring' } },
      },
      '',
      custom,
    ),
    { href: '/offerings/tailoring', label: 'Tailoring', newTab: false },
  );
  assert.deepEqual(
    resolveLink({ type: 'section', section: 'services' }, '', custom),
    { href: '/offerings', label: 'Offerings', newTab: false },
  );
  assert.deepEqual(
    resolveLink({ type: 'section', section: 'testimonials' }, '', custom),
    { href: '/kind-words', label: 'Kind Words', newTab: false },
  );
  assert.deepEqual(
    resolveLink({ type: 'section', section: 'faqs' }, '', custom),
    { href: '/questions', label: 'Questions', newTab: false },
  );
});

test('links to a switched-off section are hidden everywhere', () => {
  const off = contentRoutes({
    contentRoutes: {
      projects: { label: 'Projects', slug: 'projects', enabled: false },
      posts: { label: 'Posts', slug: 'posts' },
      services: { label: 'Services', slug: 'services' },
      testimonials: { label: 'Testimonials', slug: 'testimonials' },
      faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
    },
  });

  assert.equal(resolveLink({ type: 'section', section: 'projects' }, '', off), null);
  assert.equal(resolveLink({ type: 'external', url: '/projects' }, '', off), null);
  assert.equal(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'projects', value: { slug: 'dress', title: 'Dress' } },
      },
      '',
      off,
    ),
    null,
  );
  assert.equal(resolveLink({ type: 'external', url: '/about' }, '', off)?.href, '/about');
});
