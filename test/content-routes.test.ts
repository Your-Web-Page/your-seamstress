import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONTENT_SECTION_PAGE_SLUGS,
  DEFAULT_CONTENT_ROUTES,
  cleanSectionSlug,
  contentRoutes,
  contentRoutesWithDefaults,
  disabledSectionForPath,
  newsSitemapPath,
  pageLookupSlug,
  pageSectionKey,
  publicPagePath,
  reservedSectionSlugs,
  sectionForSegment,
  sectionPath,
  sectionSitemapPath,
  validateSectionSlug,
} from '../src/lib/routing/content-routes';
import { resolveLink } from '../src/lib/routing/links';
import { seedSettings } from '../src/payload/seed/globals';
import { textToLexical } from '../src/payload/seed/lib/lexical';
import { lexicalToPlainText } from '../src/lib/lexical/text';

const custom = contentRoutes({
  contentRoutes: {
    projects: { label: 'Portfolio', slug: 'portfolio' },
    posts: { label: 'Journal', slug: 'journal' },
    services: { label: 'Offerings', slug: 'offerings' },
  },
});

const shop = contentRoutes({
  contentRoutes: {
    projects: { label: 'Gallery', slug: 'gallery' },
    posts: { label: 'Threads', slug: 'threads' },
    services: { label: 'Services', slug: 'services' },
  },
});

test('content routes require every Settings value and never fall back', () => {
  assert.throws(() => contentRoutes(undefined), /Section routes are required/);
  assert.throws(() => contentRoutes({}), /Section routes are required/);
  assert.throws(
    () =>
      contentRoutes({
        contentRoutes: {
          projects: { label: 'Gallery', slug: 'gallery' },
          posts: { label: 'Threads', slug: 'threads' },
        },
      }),
    /services.*URL segment is required/,
  );
  assert.throws(
    () =>
      contentRoutes({
        contentRoutes: {
          projects: { label: 'Gallery', slug: 'gallery' },
          posts: { label: 'Threads', slug: 'threads' },
          services: { label: '', slug: 'services' },
        },
      }),
    /services.*Label is required/,
  );
  assert.throws(
    () =>
      contentRoutes({
        contentRoutes: {
          projects: { label: 'Gallery', slug: 'Gallery' },
          posts: { label: 'Threads', slug: 'threads' },
          services: { label: 'Services', slug: 'services' },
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
      posts: { enabled: true, label: 'Journal', singularLabel: 'Post', slug: 'journal' },
      services: DEFAULT_CONTENT_ROUTES.services,
    },
  );

  assert.throws(
    () =>
      contentRoutesWithDefaults({
        contentRoutes: {
          projects: { label: 'Gallery', slug: 'Gallery' },
        },
      }),
    /lowercase path segment/,
  );
});

test('content routes read labels and URL segments from Settings', () => {
  assert.deepEqual(custom, {
    projects: { enabled: true, label: 'Portfolio', singularLabel: 'Project', slug: 'portfolio' },
    posts: { enabled: true, label: 'Journal', singularLabel: 'Post', slug: 'journal' },
    services: { enabled: true, label: 'Offerings', singularLabel: 'Service', slug: 'offerings' },
  });
  assert.equal(sectionPath('projects', custom), '/portfolio');
  assert.equal(sectionPath('posts', custom, '/spring-notes/'), '/journal/spring-notes');
  assert.equal(sectionPath('services', custom, '/tailoring/'), '/offerings/tailoring');
});

test('the Posts switch only turns off the Posts section', () => {
  const contentRoutes_ = {
    projects: { label: 'Gallery', slug: 'gallery' },
    posts: { label: 'Threads', slug: 'threads' },
    services: { label: 'Services', slug: 'services' },
  };

  const off = contentRoutes({ contentRoutes: contentRoutes_, postsEnabled: false });
  assert.equal(off.posts.enabled, false);
  assert.equal(off.projects.enabled, true);
  assert.equal(off.services.enabled, true);
  // The route itself is kept so turning the section back on restores it.
  assert.equal(off.posts.slug, 'threads');
  assert.equal(off.posts.label, 'Threads');

  const on = contentRoutes({ contentRoutes: contentRoutes_, postsEnabled: true });
  assert.equal(on.posts.enabled, true);

  const missing = contentRoutes({ contentRoutes: contentRoutes_ });
  assert.equal(missing.posts.enabled, true, 'missing switch counts as on');

  const defaultsOff = contentRoutesWithDefaults({ postsEnabled: false });
  assert.equal(defaultsOff.posts.enabled, false);
  assert.equal(defaultsOff.posts.slug, DEFAULT_CONTENT_ROUTES.posts.slug);
  assert.equal(defaultsOff.projects.enabled, true);
});

test('disabled section paths are matched by path and ignore external URLs', () => {
  const off = contentRoutes({
    contentRoutes: {
      projects: { label: 'Gallery', slug: 'gallery' },
      posts: { label: 'Threads', slug: 'threads' },
      services: { label: 'Services', slug: 'services' },
    },
    postsEnabled: false,
  });

  assert.equal(disabledSectionForPath('/threads', off), 'posts');
  assert.equal(disabledSectionForPath('/threads/', off), 'posts');
  assert.equal(disabledSectionForPath('/threads/what-to-bring', off), 'posts');
  assert.equal(disabledSectionForPath('/threads?page=2', off), 'posts');
  assert.equal(disabledSectionForPath('/threads#top', off), 'posts');
  assert.equal(disabledSectionForPath('/gallery', off), null);
  assert.equal(disabledSectionForPath('/', off), null);
  assert.equal(disabledSectionForPath('https://yourseamstress.ca/threads', off), null);
  assert.equal(disabledSectionForPath('//yourseamstress.ca/threads', off), null);

  const on = contentRoutes({
    contentRoutes: {
      projects: { label: 'Gallery', slug: 'gallery' },
      posts: { label: 'Threads', slug: 'threads' },
      services: { label: 'Services', slug: 'services' },
    },
  });
  assert.equal(disabledSectionForPath('/threads', on), null);
});

test('sitemap URLs are named from the configured section slugs', () => {
  assert.equal(sectionSitemapPath('projects', custom), '/portfolio-sitemap.xml');
  assert.equal(sectionSitemapPath('posts', custom), '/journal-sitemap.xml');
  assert.equal(sectionSitemapPath('services', custom), '/offerings-sitemap.xml');
  assert.equal(newsSitemapPath(custom), '/journal-news-sitemap.xml');

  assert.equal(sectionSitemapPath('posts', shop), '/threads-sitemap.xml');
  assert.equal(newsSitemapPath(shop), '/threads-news-sitemap.xml');
});

test('section slugs are normalised and reserved routes are rejected', () => {
  assert.equal(cleanSectionSlug('  Custom Section! '), 'custom-section');
  assert.equal(cleanSectionSlug('///'), '');
  assert.equal(validateSectionSlug('portfolio'), true);
  assert.equal(validateSectionSlug('Portfolio'), true);
  assert.match(String(validateSectionSlug('')), /Enter a URL segment/);
  assert.match(String(validateSectionSlug('our section!')), /lowercase/);
  assert.match(String(validateSectionSlug('services')), /already used/);
  assert.match(String(validateSectionSlug('projects')), /already used/);
  assert.match(String(validateSectionSlug('posts')), /already used/);
  assert.equal(validateSectionSlug('projects', ['projects']), true);
  assert.equal(validateSectionSlug('posts', ['posts']), true);
  assert.equal(validateSectionSlug('services', ['services']), true);
});

test('reserved section slugs include configured and derived sitemap routes', () => {
  const reserved = reservedSectionSlugs(custom);
  assert.ok(reserved.has('portfolio'));
  assert.ok(reserved.has('portfolio-sitemap.xml'));
  assert.ok(reserved.has('journal-news-sitemap.xml'));
  assert.ok(reserved.has('sitemaps'));
  assert.match(String(validateSectionSlug('portfolio', [], custom)), /already used/);
  assert.match(String(validateSectionSlug('journal', [], custom)), /already used/);
  assert.equal(validateSectionSlug('portfolio', ['portfolio'], custom), true);
  assert.equal(validateSectionSlug('new-section', [], custom), true);
});

test('duplicate Settings segments are rejected instead of being auto-renamed', () => {
  assert.throws(
    () =>
      contentRoutes({
        contentRoutes: {
          projects: { label: 'Gallery', slug: 'stories' },
          posts: { label: 'Threads', slug: 'stories' },
          services: { label: 'Services', slug: 'services' },
        },
      }),
    /URL segments must be unique/,
  );
});

test('configured section URLs map to the section page documents', () => {
  assert.equal(sectionForSegment('portfolio', custom), 'projects');
  assert.equal(sectionForSegment('journal', custom), 'posts');
  assert.equal(sectionForSegment('gallery', custom), null);
  assert.equal(sectionForSegment('threads', custom), null);
  assert.equal(sectionForSegment('offerings', custom), 'services');
  assert.equal(sectionForSegment('services', custom), null);
  assert.equal(sectionForSegment('contact', custom), null);

  assert.deepEqual(pageLookupSlug(['portfolio'], custom), ['gallery']);
  assert.deepEqual(pageLookupSlug(['journal'], custom), ['posts']);
  assert.deepEqual(pageLookupSlug(['posts'], custom), null);
  assert.deepEqual(pageLookupSlug(['offerings'], custom), ['services']);
  assert.deepEqual(pageLookupSlug(['services'], custom), null);
  assert.deepEqual(pageLookupSlug(['gallery'], custom), null);
  assert.deepEqual(pageLookupSlug(['portfolio', 'dress'], custom), ['gallery', 'dress']);
  assert.deepEqual(pageLookupSlug(['offerings', 'tailoring'], custom), ['services', 'tailoring']);
  assert.deepEqual(pageLookupSlug(['contact'], custom), ['contact']);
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

  for (const section of Object.keys(routes) as (keyof typeof routes)[]) {
    const route = routes[section];
    assert.ok(route.label.trim(), `${section} label`);
    assert.equal(sectionForSegment(route.slug, routes), section);
    assert.equal(sectionPath(section, routes), `/${route.slug}`);
    assert.equal(sectionSitemapPath(section, routes), `/${route.slug}-sitemap.xml`);
    assert.deepEqual(pageLookupSlug([route.slug], routes), [CONTENT_SECTION_PAGE_SLUGS[section]]);
    assert.equal(
      publicPagePath(CONTENT_SECTION_PAGE_SLUGS[section], routes),
      sectionPath(section, routes),
    );    
  }

  assert.equal(newsSitemapPath(routes), `/${routes.posts.slug}-news-sitemap.xml`);
});

test('page documents resolve to configured public paths and labels', () => {
  assert.equal(pageSectionKey('gallery'), 'projects');
  assert.equal(pageSectionKey('posts'), 'posts');
  assert.equal(pageSectionKey('threads'), null);
  assert.equal(pageSectionKey('services'), 'services');
  assert.equal(pageSectionKey('about'), null);

  assert.equal(publicPagePath('gallery', custom), '/portfolio');
  assert.equal(publicPagePath('gallery', shop), '/gallery');
  assert.equal(publicPagePath('posts', custom), '/journal');
  assert.equal(publicPagePath('services', custom), '/offerings');
  assert.equal(publicPagePath('about', custom), '/about');
  assert.equal(publicPagePath('about/team', custom), '/about/team');
  assert.equal(publicPagePath('home', custom), '/');
});

test('links use the configured paths and section labels', () => {
  assert.deepEqual(
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'pages', value: { slug: 'gallery', title: 'Gallery' } },
      },
      '',
      custom,
    ),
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
    resolveLink(
      {
        type: 'internal',
        internal: { relationTo: 'pages', value: { slug: 'services', title: 'Services' } },
      },
      '',
      custom,
    ),
    { href: '/offerings', label: 'Offerings', newTab: false },
  );
});
