/**
 * Exactness checks for the site-owned seed content.
 *
 * Core verifies collection counts, the search index and section layouts. These
 * checks cover the fields, relationships and globals that only this site knows
 * about, so `/api/seed` and CI can both refuse an incomplete seed.
 */
import type { Payload } from 'payload';
import { SECTION_PAGE_GLOBALS } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { COMPANY } from './company';
import { SUBSCRIBER_EMAIL_HTML } from './email';
import { FAQ_GROUPS } from './faqs';
import { SEED_CONTENT_ROUTES } from './globals';
import { MACROS } from './macros';
import { PAGE_BLUEPRINTS, SECTION_PAGE_BLUEPRINTS } from './pages';
import { POST_CATEGORIES, POSTS } from './posts';
import { PROJECTS, PROJECT_TYPES } from './projects';
import { SERVICES } from './services';
import { TESTIMONIALS, TESTIMONIAL_SOURCES } from './testimonials';

function nonEmpty(value: unknown): boolean {
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return Boolean(value);
}

function lexicalTextLength(value: any): number {
  const text: string[] = [];
  const walk = (node: any) => {
    if (!node) return;
    if (typeof node === 'string') text.push(node);
    if (node.text) text.push(String(node.text));
    for (const child of node.children ?? []) walk(child);
    if (node.root) walk(node.root);
  };
  walk(value);
  return text.join('').replace(/\s+/g, ' ').trim().length;
}

/** Return every site-owned seed mismatch; an empty list means exact. */
export async function verifySeamstressSeed(payload: Payload): Promise<string[]> {
  const failures: string[] = [];
  const check = (name: string, condition: unknown, detail = '') => {
    if (!condition) failures.push(`${name}${detail ? `: ${detail}` : ''}`);
  };
  const all = async (collection: any) =>
    (
      await payload.find({
        collection,
        limit: 1000,
        pagination: false,
        depth: 2,
        overrideAccess: true,
      })
    ).docs as any[];

  const [services, projectTypes, projects, postCategories, posts, faqCategories, faqs, testimonialSources, testimonials, pages, forms, macros, users] =
    await Promise.all([
      all('services'),
      all('project-types'),
      all('projects'),
      all('post-categories'),
      all('posts'),
      all('faq-categories'),
      all('faqs'),
      all('testimonial-sources'),
      all('testimonials'),
      all('pages'),
      all('forms'),
      all('macros'),
      all('users'),
    ]);

  check('services match seed', services.length === SERVICES.length);
  check(
    'service slugs match seed',
    JSON.stringify(services.map((service) => service.slug).sort()) ===
      JSON.stringify(SERVICES.map((service) => service.slug).sort()),
  );
  for (const service of services) {
    check(`service ${service.slug} published`, service._status === 'published');
    check(
      `service ${service.slug} has required copy`,
      nonEmpty(service.title) &&
        lexicalTextLength(service.short) > 0 &&
        lexicalTextLength(service.intro) > 0 &&
        nonEmpty(service.overview) &&
        nonEmpty(service.included) &&
        nonEmpty(service.forWho) &&
        nonEmpty(service.steps),
    );
    check(
      `service ${service.slug} has SEO`,
      nonEmpty(service.meta?.title) && nonEmpty(service.meta?.description),
    );
  }

  const typeIds = new Set(projectTypes.map((type) => String(type.id)));
  check('project types match seed', projectTypes.length === PROJECT_TYPES.length);
  check(
    'project type titles are unique',
    new Set(projectTypes.map((type) => type.title)).size === projectTypes.length,
  );
  check('projects match seed', projects.length === PROJECTS.length);
  check(
    'project slugs match seed',
    JSON.stringify(projects.map((project) => project.slug).sort()) ===
      JSON.stringify(PROJECTS.map((project) => project.slug).sort()),
  );
  for (const project of projects) {
    const type = typeof project.type === 'object' ? project.type?.id : project.type;
    check(`project ${project.slug} published`, project._status === 'published');
    check(`project ${project.slug} type resolves`, typeIds.has(String(type)));
    check(
      `project ${project.slug} has copy`,
      nonEmpty(project.title) &&
        lexicalTextLength(project.summary) > 0 &&
        lexicalTextLength(project.challenge) > 0 &&
        lexicalTextLength(project.approach) > 0 &&
        nonEmpty(project.outcomes) &&
        nonEmpty(project.tags),
    );
  }

  const expectedCategoryTitles = Array.from(
    new Set([
      ...POST_CATEGORIES.filter((title) => title !== 'All'),
      ...POSTS.map((post) => post.category),
    ]),
  ).sort();
  check('post categories match seed usage', postCategories.length === expectedCategoryTitles.length);
  check(
    'post category titles match seed usage',
    JSON.stringify(postCategories.map((category) => category.title).sort()) ===
      JSON.stringify(expectedCategoryTitles),
  );
  check(
    'post categories unique',
    new Set(postCategories.map((category) => category.title)).size ===
      postCategories.length,
  );
  check('posts match seed', posts.length === POSTS.length);
  check(
    'post slugs match seed',
    JSON.stringify(posts.map((post) => post.slug).sort()) ===
      JSON.stringify(POSTS.map((post) => post.slug).sort()),
  );
  const categoryIds = new Set(postCategories.map((category) => String(category.id)));
  const userIds = new Set(users.map((user) => String(user.id)));
  for (const post of posts) {
    const category = typeof post.category === 'object' ? post.category?.id : post.category;
    const author = typeof post.author === 'object' ? post.author?.id : post.author;
    check(`post ${post.slug} published`, post._status === 'published');
    check(`post ${post.slug} category resolves`, categoryIds.has(String(category)));
    check(`post ${post.slug} author resolves`, userIds.has(String(author)));
    check(
      `post ${post.slug} has copy`,
      nonEmpty(post.title) &&
        lexicalTextLength(post.excerpt) > 0 &&
        lexicalTextLength(post.content) > 0 &&
        nonEmpty(post.tags),
    );
    check(
      `post ${post.slug} has dates`,
      nonEmpty(post.publishDate) &&
        !Number.isNaN(Date.parse(String(post.publishDate))) &&
        Number(post.readTime) > 0,
    );
    check(
      `post ${post.slug} has SEO`,
      nonEmpty(post.meta?.title) && nonEmpty(post.meta?.description),
    );
  }

  check('FAQ groups match seed', faqCategories.length === FAQ_GROUPS.length);
  check(
    'FAQ category titles unique',
    new Set(faqCategories.map((category) => category.title)).size ===
      faqCategories.length,
  );
  const faqCategoryIds = new Set(faqCategories.map((category) => String(category.id)));
  const expectedFaqCount = FAQ_GROUPS.reduce(
    (sum, group) => sum + group.items.length,
    0,
  );
  check('FAQs match seed count', faqs.length === expectedFaqCount);
  check('FAQ key ids unique', new Set(faqs.map((faq) => faq.keyId)).size === faqs.length);
  for (const faq of faqs) {
    const category = typeof faq.category === 'object' ? faq.category?.id : faq.category;
    check(`faq ${faq.keyId} category resolves`, faqCategoryIds.has(String(category)));
    check(
      `faq ${faq.keyId} has content`,
      nonEmpty(faq.question) && lexicalTextLength(faq.answer) > 0,
    );
    check(`faq ${faq.keyId} published`, faq._status === 'published');
  }

  check(
    'testimonial sources match seed',
    testimonialSources.length === TESTIMONIAL_SOURCES.length,
  );
  const sourceIds = new Set(testimonialSources.map((source) => String(source.id)));
  check('testimonials match seed', testimonials.length === TESTIMONIALS.length);
  check(
    'testimonial key ids unique',
    new Set(testimonials.map((testimonial) => testimonial.keyId)).size ===
      testimonials.length,
  );
  for (const testimonial of testimonials) {
    const source =
      typeof testimonial.source === 'object'
        ? testimonial.source?.id
        : testimonial.source;
    check(
      `testimonial ${testimonial.keyId} source resolves`,
      sourceIds.has(String(source)),
    );
    check(
      `testimonial ${testimonial.keyId} complete`,
      lexicalTextLength(testimonial.quote) > 0 &&
        nonEmpty(testimonial.authorName) &&
        typeof testimonial.approved === 'boolean',
    );
    check(
      `testimonial ${testimonial.keyId} published`,
      testimonial._status === 'published',
    );
  }

  check('macros match seed', macros.length === MACROS.length);
  check(
    'macro keys match seed',
    JSON.stringify(macros.map((macro) => macro.key).sort()) ===
      JSON.stringify(MACROS.map((macro) => macro.key).sort()),
  );

  check('pages match seed', pages.length === PAGE_BLUEPRINTS.length);
  check(
    'page slugs match seed',
    JSON.stringify(pages.map((page) => page.slug).sort()) ===
      JSON.stringify(PAGE_BLUEPRINTS.map((page) => page.slug).sort()),
  );
  const contact = pages.find((page) => page.slug === 'contact');
  check('contact page exists', Boolean(contact));
  const contactFormBlock = contact?.layout?.find(
    (block: any) => block.blockType === 'form',
  );
  const contactFormId =
    typeof contactFormBlock?.form === 'object'
      ? contactFormBlock.form?.id
      : contactFormBlock?.form;
  check(
    'contact page form relationship resolves',
    Boolean(contactFormId) &&
      forms.some((form) => String(form.id) === String(contactFormId)),
  );
  for (const page of pages) {
    check(`page ${page.slug} published`, page._status === 'published');
    check(
      `page ${page.slug} has layout`,
      Array.isArray(page.layout) && page.layout.length > 0,
    );
    check(
      `page ${page.slug} has SEO`,
      nonEmpty(page.meta?.title) && nonEmpty(page.meta?.description),
    );
  }

  for (const [section, globalSlug] of Object.entries(SECTION_PAGE_GLOBALS)) {
    const global = await payload.findGlobal({
      slug: globalSlug as never,
      depth: 2,
      overrideAccess: true,
    });
    const blueprint = (SECTION_PAGE_BLUEPRINTS as Record<string, any>)[section];
    const layout = (global as any).layout;
    check(
      `section ${section} has seeded layout`,
      Array.isArray(layout) && layout.length === blueprint.layout.length,
    );
    check(
      `section ${section} has seeded SEO`,
      (global as any).meta?.title === blueprint.meta.title &&
        (global as any).meta?.description === blueprint.meta.description,
    );
  }

  const settings = await payload.findGlobal({
    slug: 'settings',
    depth: 2,
    overrideAccess: true,
  });
  check(
    'settings brand/domain/email',
    settings.brand === COMPANY.brand &&
      settings.domain === COMPANY.domain &&
      (settings as any).email?.address === COMPANY.email,
  );
  check(
    'settings location and legal complete',
    nonEmpty(settings.location?.city) &&
      nonEmpty(settings.location?.province) &&
      nonEmpty(settings.location?.summary) &&
      nonEmpty(settings.legal?.entity) &&
      nonEmpty(settings.legal?.tradeNameStatement) &&
      nonEmpty(settings.legal?.copyrightHolder),
  );
  check(
    'settings keywords and areas populated',
    Array.isArray(settings.keywords) &&
      settings.keywords.length > 0 &&
      Array.isArray(settings.areaServed) &&
      settings.areaServed.length > 0,
  );
  check(
    'settings routes match seed',
    JSON.stringify(settings.contentRoutes) === JSON.stringify(SEED_CONTENT_ROUTES),
  );

  const social = await payload.findGlobal({
    slug: 'social-integration',
    depth: 0,
    overrideAccess: true,
  });
  check('site-wide email switch on', (social as any).email?.enabled === true);
  const postsDefaults = await payload.findGlobal({
    slug: 'publishing-posts' as any,
    depth: 0,
    overrideAccess: true,
  });
  check(
    'Posts publishing defaults exact',
    (postsDefaults as any).enabled === true &&
      (postsDefaults as any).email?.enabled === true &&
      (postsDefaults as any).email?.subject === '{{title}}' &&
      (postsDefaults as any).email?.fromEmail === COMPANY.email &&
      (postsDefaults as any).email?.fromName === COMPANY.brand &&
      (postsDefaults as any).email?.template === SUBSCRIBER_EMAIL_HTML,
  );
  check(
    'Posts feed placements on and stories off',
    (postsDefaults as any).facebookFeed?.enabled === true &&
      (postsDefaults as any).instagramFeed?.enabled === true &&
      (postsDefaults as any).googleUpdates?.enabled === true &&
      (postsDefaults as any).linkedinFeed?.enabled === true &&
      (postsDefaults as any).facebookStory?.enabled === false &&
      (postsDefaults as any).instagramStory?.enabled === false,
  );
  const projectsDefaults = await payload.findGlobal({
    slug: 'publishing-projects' as any,
    depth: 0,
    overrideAccess: true,
  });
  check(
    'Projects publishing defaults exact',
    (projectsDefaults as any).enabled === true &&
      (projectsDefaults as any).googlePhotos?.enabled === true &&
      (projectsDefaults as any).googleUpdates?.enabled === false &&
      (projectsDefaults as any).facebookFeed?.enabled === true &&
      (projectsDefaults as any).instagramFeed?.enabled === true &&
      (projectsDefaults as any).linkedinFeed?.enabled === true,
  );
  const pressDefaults = await payload.findGlobal({
    slug: 'publishing-press' as any,
    depth: 0,
    overrideAccess: true,
  });
  check(
    'Press publishing defaults exact',
    (pressDefaults as any).enabled === true &&
      (pressDefaults as any).googleUpdates?.enabled === true &&
      (pressDefaults as any).googlePhotos?.enabled === false &&
      (pressDefaults as any).linkedinFeed?.enabled === true,
  );

  const navigation = await payload.findGlobal({
    slug: 'navigation',
    depth: 2,
    overrideAccess: true,
  });
  const navItems = (navigation as any).items ?? [];
  check('navigation populated', navItems.length >= 7);
  const navCta = (navigation as any).ctaLink;
  const navCtaId =
    typeof navCta?.internal?.value === 'object'
      ? navCta.internal.value?.id
      : navCta?.internal?.value;
  check(
    'navigation CTA from contact page',
    Boolean(navCta?.enabled) && String(navCtaId) === String(contact?.id),
  );
  const footer = await payload.findGlobal({
    slug: 'footer',
    depth: 2,
    overrideAccess: true,
  });
  check(
    'footer columns populated',
    Array.isArray((footer as any).columns) &&
      (footer as any).columns.length === 3 &&
      (footer as any).columns.every((column: any) => column.items?.length > 0),
  );
  check(
    'footer bottom links populated',
    ((footer as any).bottomLinks?.length ?? 0) >= 2,
  );

  const subscribers = await payload.find({
    collection: 'subscribers',
    limit: 1000,
    pagination: false,
    overrideAccess: true,
  });
  check(
    'subscribers preserved separately from seed',
    subscribers.docs.every((subscriber) => typeof subscriber.email === 'string'),
  );

  return failures;
}
