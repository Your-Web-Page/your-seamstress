/**
 * Exactness checks for the site-owned seed content.
 *
 * Core verifies collection counts, the search index and section layouts. These
 * checks cover the fields, relationships and globals that only this site knows
 * about, so `/api/seed` and CI can both refuse an incomplete seed.
 */
import type { Payload } from 'payload';
import { SECTION_PAGE_GLOBALS } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { lexicalToPlainText } from '@your-web-page/yourweb-core/lib/lexical/text';
import type { MacroMap } from '@your-web-page/yourweb-core/lib/macros/macros';
import {
  getLinkTargets,
  internalPath,
} from '@your-web-page/yourweb-core/payload/seed/lib/internal-links';
import {
  sectionsToLexical,
  textToLexical,
} from '@your-web-page/yourweb-core/payload/seed/lib/lexical';
import { COMPANY } from './company';
import { SUBSCRIBER_EMAIL_HTML } from './email';
import { FAQ_GROUPS } from './faqs';
import { buildFormSeedData, FORM_DEFINITIONS } from './forms';
import {
  POST_PUBLISHING_PLACEMENTS,
  PROJECT_PUBLISHING_PLACEMENTS,
  SEED_CONTENT_ROUTES,
  SETTINGS_KEYWORDS,
  SETTINGS_SEO,
} from './globals';
import { MACROS } from './macros';
import {
  buildSeedPageLayout,
  buildSeedSectionLayout,
  PAGE_BLUEPRINTS,
  SECTION_PAGE_BLUEPRINTS,
} from './pages';
import { POST_CATEGORIES, POSTS } from './posts';
import { PROJECTS, PROJECT_TYPES } from './projects';
import { SERVICES } from './services';
import { TESTIMONIALS, TESTIMONIAL_SOURCES } from './testimonials';

function plain(value: unknown): string {
  return lexicalToPlainText(value).replace(/\s+/g, ' ').trim();
}

function stable(value: any): any {
  if (Array.isArray(value)) return value.map(stable);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, stable(value[key])]),
  );
}

function stableStringify(value: any): string {
  return JSON.stringify(stable(value));
}

function firstDifference(actual: any, expected: any, path = ''): string | null {
  if (stableStringify(actual) === stableStringify(expected)) return null;
  if (Array.isArray(actual) && Array.isArray(expected)) {
    if (actual.length !== expected.length) {
      return `${path} length ${actual.length} != ${expected.length}`;
    }
    for (let index = 0; index < actual.length; index += 1) {
      const difference = firstDifference(actual[index], expected[index], `${path}[${index}]`);
      if (difference) return difference;
    }
    return `${path} differs`;
  }
  if (actual && expected && typeof actual === 'object' && typeof expected === 'object') {
    for (const key of new Set([...Object.keys(actual), ...Object.keys(expected)])) {
      const difference = firstDifference(
        actual[key],
        expected[key],
        path ? `${path}.${key}` : key,
      );
      if (difference) return difference;
    }
    return `${path} differs`;
  }
  return `${path}: ${JSON.stringify(actual)} != ${JSON.stringify(expected)}`;
}

/** Strip storage-only fields so a written document can be compared to its seed. */
function normalizedLink(
  value: any,
  targets: Map<string, string>,
): Record<string, any> | null {
  if (typeof value.type !== 'string') return null;
  let target = '';
  if (value.type === 'section') {
    target = `section:${value.section ?? ''}`;
  } else if (value.type === 'internal') {
    const related = value.internal?.value;
    const id =
      related && typeof related === 'object' ? String(related.id ?? '') : String(related ?? '');
    target = targets.get(id) ?? `internal:${id}`;
  } else if (value.type === 'external') {
    const raw = typeof value.url === 'string' ? value.url : plain(value.url);
    target = internalPath(raw) ?? raw;
  } else {
    return null;
  }
  return {
    label: value.label ? plain(value.label) : undefined,
    target,
    newTab: Boolean(value.newTab),
    enabled: value.enabled !== false,
  };
}

function normalize(
  value: any,
  key = '',
  targets = new Map<string, string>(),
): any {
  if (Array.isArray(value)) {
    const items = value.map((item) => normalize(item, key, targets));
    return items.length ? items : undefined;
  }
  if (key === 'form') return 'seeded-form';
  if (key === 'macro' && value && typeof value === 'object') {
    return String(value.id ?? value.key ?? '');
  }
  if (!value || typeof value !== 'object') return value;

  const link = normalizedLink(value, targets);
  if (link) return link;

  const result: Record<string, any> = {};
  for (const [childKey, child] of Object.entries(value)) {
    if (['id', 'createdAt', 'updatedAt', 'blockName', 'databaseID'].includes(childKey)) {
      continue;
    }
    if (
      (key === 'value' || key === 'form') &&
      child &&
      typeof child === 'object' &&
      (child as any).id != null
    ) {
      result[childKey] = String((child as any).id);
      continue;
    }
    result[childKey] = normalize(child, childKey, targets);
  }
  return Object.keys(result).length ? result : undefined;
}

/** Return every site-owned seed mismatch; an empty list means exact. */
export async function verifySeamstressSeed(payload: Payload): Promise<string[]> {
  const failures: string[] = [];
  const check = (name: string, condition: unknown, detail = '') => {
    if (!condition) failures.push(`${name}${detail ? `: ${detail}` : ''}`);
  };
  let macroMap: MacroMap = {};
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

  macroMap = Object.fromEntries(
    MACROS.map((macro) => {
      const stored = macros.find((entry) => entry.key === macro.key);
      return [
        macro.key,
        {
          id: stored?.id,
          key: macro.key,
          title: macro.title,
          value: macro.value,
          url: macro.link?.url,
          newTab: macro.link?.newTab,
        },
      ];
    }),
  );

  const pathById = new Map(
    [...(await getLinkTargets(payload)).values()].map((target) => [
      String(target.id),
      target.path,
    ]),
  );
  const normalizeSeed = (value: any) => normalize(value, '', pathById);
  const expectedRich = (value: any) => normalizeSeed(textToLexical(value, macroMap));
  const expectedSections = (value: any) =>
    normalizeSeed(sectionsToLexical(value, macroMap));
  const sameRich = (actual: any, expected: any) =>
    stableStringify(normalizeSeed(actual)) === stableStringify(expected);

  check('services match seed', services.length === SERVICES.length);
  check(
    'service slugs match seed',
    JSON.stringify(services.map((service) => service.slug).sort()) ===
      JSON.stringify(SERVICES.map((service) => service.slug).sort()),
  );
  for (const service of services) {
    const source = SERVICES.find((entry) => entry.slug === service.slug);
    check(`service ${service.slug} exists in seed`, Boolean(source));
    if (!source) continue;
    check(`service ${service.slug} published`, service._status === 'published');
    check(`service ${service.slug} title exact`, service.title === source.title);
    check(
      `service ${service.slug} short exact`,
      sameRich(service.short, expectedRich(source.short)),
    );
    check(
      `service ${service.slug} intro exact`,
      sameRich(service.intro, expectedRich(source.intro)),
    );
    check(
      `service ${service.slug} overview exact`,
      stableStringify(service.overview?.map((row: any) => normalizeSeed(row.text))) ===
        stableStringify(source.overview.map(expectedRich)),
    );
    check(
      `service ${service.slug} included exact`,
      stableStringify(service.included?.map((row: any) => normalizeSeed(row.text))) ===
        stableStringify(source.included.map(expectedRich)),
    );
    check(
      `service ${service.slug} forWho exact`,
      stableStringify(service.forWho?.map((row: any) => normalizeSeed(row.text))) ===
        stableStringify(source.forWho.map(expectedRich)),
    );
    check(
      `service ${service.slug} steps exact`,
      stableStringify(
        service.steps?.map((step: any) => ({
          title: normalizeSeed(step.title),
          description: normalizeSeed(step.description),
        })),
      ) ===
        stableStringify(
          source.steps.map((step) => ({
            title: expectedRich(step.title),
            description: expectedRich(step.description),
          })),
        ),
    );
    check(
      `service ${service.slug} SEO exact`,
      service.meta?.title === source.metaTitle &&
        service.meta?.description === source.metaDescription,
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
    const source = PROJECTS.find((entry) => entry.slug === project.slug);
    const type = typeof project.type === 'object' ? project.type?.id : project.type;
    const typeTitle =
      typeof project.type === 'object' ? project.type?.title : undefined;
    check(`project ${project.slug} exists in seed`, Boolean(source));
    if (!source) continue;
    check(`project ${project.slug} published`, project._status === 'published');
    check(`project ${project.slug} type resolves`, typeIds.has(String(type)));
    check(`project ${project.slug} type exact`, typeTitle === source.type);
    check(`project ${project.slug} title exact`, project.title === source.title);
    check(
      `project ${project.slug} role exact`,
      sameRich(project.role, expectedRich(source.role)),
    );
    check(
      `project ${project.slug} summary exact`,
      sameRich(project.summary, expectedRich(source.summary)),
    );
    check(
      `project ${project.slug} challenge exact`,
      sameRich(project.challenge, expectedRich(source.challenge)),
    );
    check(
      `project ${project.slug} approach exact`,
      sameRich(project.approach, expectedRich(source.approach)),
    );
    check(
      `project ${project.slug} outcomes exact`,
      stableStringify(project.outcomes?.map((row: any) => normalizeSeed(row.text))) ===
        stableStringify(source.outcomes.map(expectedRich)),
    );
    check(
      `project ${project.slug} tags exact`,
      JSON.stringify(project.tags?.map((row: any) => row.tag)) ===
        JSON.stringify(source.tags),
    );
    check(
      `project ${project.slug} SEO exact`,
      project.meta?.title === source.metaTitle &&
        project.meta?.description === source.metaDescription,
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
    const source = POSTS.find((entry) => entry.slug === post.slug);
    const category = typeof post.category === 'object' ? post.category?.id : post.category;
    const categoryTitle =
      typeof post.category === 'object' ? post.category?.title : undefined;
    const author = typeof post.author === 'object' ? post.author?.id : post.author;
    check(`post ${post.slug} exists in seed`, Boolean(source));
    if (!source) continue;
    check(`post ${post.slug} published`, post._status === 'published');
    check(`post ${post.slug} category resolves`, categoryIds.has(String(category)));
    check(`post ${post.slug} category exact`, categoryTitle === source.category);
    check(`post ${post.slug} author resolves`, userIds.has(String(author)));
    check(`post ${post.slug} title exact`, post.title === source.title);
    check(
      `post ${post.slug} excerpt exact`,
      sameRich(post.excerpt, expectedRich(source.excerpt)),
    );
    check(
      `post ${post.slug} content exact`,
      sameRich(post.content, expectedSections(source.sections)),
    );
    check(
      `post ${post.slug} tags exact`,
      JSON.stringify(post.tags?.map((row: any) => row.tag)) ===
        JSON.stringify(source.tags),
    );
    check(
      `post ${post.slug} dates exact`,
      post.publishDate === source.publishDate &&
        post.isoDate === source.isoDate &&
        Number(post.readTime) === source.readTime,
    );
    check(
      `post ${post.slug} SEO exact`,
      post.meta?.title === source.metaTitle &&
        post.meta?.description === source.metaDescription,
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
  const faqSource = FAQ_GROUPS.flatMap((group) =>
    group.items.map((item) => ({ ...item, group: group.title })),
  );
  for (const faq of faqs) {
    const source = faqSource.find((item) => item.id === faq.keyId);
    const category = typeof faq.category === 'object' ? faq.category?.id : faq.category;
    const categoryTitle =
      typeof faq.category === 'object' ? faq.category?.title : undefined;
    check(`faq ${faq.keyId} exists in seed`, Boolean(source));
    if (!source) continue;
    check(`faq ${faq.keyId} category resolves`, faqCategoryIds.has(String(category)));
    check(`faq ${faq.keyId} category exact`, categoryTitle === source.group);
    check(`faq ${faq.keyId} question exact`, faq.question === source.question);
    check(
      `faq ${faq.keyId} answer exact`,
      sameRich(faq.answer, expectedRich(source.answer)),
    );
    check(
      `faq ${faq.keyId} home flag exact`,
      Boolean(faq.featuredOnHome) === Boolean(source.featuredOnHome),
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
    const seeded = TESTIMONIALS.find((entry) => entry.id === testimonial.keyId);
    const source =
      typeof testimonial.source === 'object'
        ? testimonial.source?.id
        : testimonial.source;
    const sourceName =
      typeof testimonial.source === 'object' ? testimonial.source?.name : undefined;
    check(`testimonial ${testimonial.keyId} exists in seed`, Boolean(seeded));
    if (!seeded) continue;
    check(
      `testimonial ${testimonial.keyId} source resolves`,
      sourceIds.has(String(source)),
    );
    check(`testimonial ${testimonial.keyId} source exact`, sourceName === seeded.source);
    check(
      `testimonial ${testimonial.keyId} quote exact`,
      sameRich(testimonial.quote, expectedRich(seeded.quote)),
    );
    check(
      `testimonial ${testimonial.keyId} author exact`,
      testimonial.authorName === seeded.authorName &&
        testimonial.location === seeded.location &&
        Boolean(testimonial.approved) === Boolean(seeded.approved),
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
  for (const macro of macros) {
    const source = MACROS.find((entry) => entry.key === macro.key);
    check(`macro ${macro.key} exists in seed`, Boolean(source));
    if (!source) continue;
    const actualTarget = macro.link
      ? (normalizedLink(macro.link, pathById)?.target ?? null)
      : null;
    const expectedTarget = source.link
      ? (internalPath(source.link.url) ?? source.link.url)
      : null;
    check(
      `macro ${macro.key} exact`,
      macro.title === source.title &&
        macro.value === source.value &&
        actualTarget === expectedTarget &&
        Boolean(macro.link?.newTab) === Boolean(source.link?.newTab),
    );
  }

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
  check('forms match seed', forms.length === FORM_DEFINITIONS.length);
  for (const form of forms) {
    const source = FORM_DEFINITIONS.find((entry) => entry.title === form.title);
    check(`form ${form.title} exists in seed`, Boolean(source));
    if (!source) continue;
    const actualForm = normalizeSeed(form);
    const expectedForm = normalizeSeed(buildFormSeedData(source));
    check(
      `form ${form.title} exact`,
      stableStringify(actualForm) === stableStringify(expectedForm),
      firstDifference(actualForm, expectedForm) ?? '',
    );
  }
  for (const page of pages) {
    const blueprint = PAGE_BLUEPRINTS.find((entry) => entry.slug === page.slug);
    check(`page ${page.slug} exists in seed`, Boolean(blueprint));
    if (!blueprint) continue;
    const expectedLayout = buildSeedPageLayout(blueprint, contactFormId, macroMap);
    check(`page ${page.slug} published`, page._status === 'published');
    check(`page ${page.slug} title exact`, page.title === blueprint.title);
    const pageActual = normalizeSeed(page.layout);
    const pageExpected = normalizeSeed(expectedLayout);
    check(
      `page ${page.slug} layout exact`,
      stableStringify(pageActual) === stableStringify(pageExpected),
      firstDifference(pageActual, pageExpected) ?? '',
    );
    check(
      `page ${page.slug} SEO exact`,
      page.meta?.title === blueprint.meta.title &&
        page.meta?.description === blueprint.meta.description,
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
    const expectedLayout = buildSeedSectionLayout(blueprint, macroMap);
    const sectionActual = normalizeSeed(layout);
    const sectionExpected = normalizeSeed(expectedLayout);
    check(
      `section ${section} layout exact`,
      stableStringify(sectionActual) === stableStringify(sectionExpected),
      firstDifference(sectionActual, sectionExpected) ?? '',
    );
    check(
      `section ${section} SEO exact`,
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
    'settings brand/domain exact',
    settings.brand === COMPANY.brand &&
      settings.seoName === COMPANY.seoName &&
      settings.domain === COMPANY.domain &&
      settings.priceRange === COMPANY.priceRange,
  );
  check(
    'settings SEO exact',
    settings.meta?.title === SETTINGS_SEO.title &&
      settings.meta?.description === SETTINGS_SEO.description,
  );
  check(
    'settings location exact',
    stableStringify(settings.location) ===
      stableStringify({
        streetNumber: COMPANY.location.streetNumber,
        streetAddress: COMPANY.location.streetAddress,
        city: COMPANY.location.city,
        province: COMPANY.location.province,
        provinceCode: COMPANY.location.provinceCode,
        country: COMPANY.location.country,
        countryCode: COMPANY.location.countryCode,
        postalCode: COMPANY.location.postalCode,
        summary: COMPANY.location.summary,
      }),
  );
  check(
    'settings legal exact',
    stableStringify(settings.legal) ===
      stableStringify({
        entity: COMPANY.legal.entity,
        tradeNameStatement: COMPANY.legal.tradeNameStatement,
        copyrightHolder: COMPANY.legal.copyrightHolder,
      }),
  );
  check(
    'settings credit exact',
    JSON.stringify(settings.credit) === JSON.stringify(COMPANY.credit),
  );
  check(
    'settings social exact',
    JSON.stringify(settings.social) === JSON.stringify(COMPANY.social),
  );
  check(
    'settings areas and keywords exact',
    JSON.stringify(settings.areaServed?.map((row: any) => row.label)) ===
      JSON.stringify(COMPANY.reach.areaServed) &&
      JSON.stringify(settings.keywords?.map((row: any) => row.keyword)) ===
        JSON.stringify(SETTINGS_KEYWORDS),
  );
  check(
    'settings routes exact',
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
      (postsDefaults as any).email?.fromName === COMPANY.seoName &&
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
  const placementDefaultsMatch = (
    defaults: any,
    expected: Record<string, { enabled: boolean; text?: string }>,
  ) =>
    Object.entries(expected).every(
      ([field, value]) =>
        defaults?.[field]?.enabled === value.enabled &&
        (value.text === undefined || defaults?.[field]?.text === value.text),
    );
  check(
    'Posts placement copy exact',
    placementDefaultsMatch(postsDefaults, POST_PUBLISHING_PLACEMENTS),
  );

  const projectsDefaults = await payload.findGlobal({
    slug: 'publishing-projects' as any,
    depth: 0,
    overrideAccess: true,
  });
  check(
    `${SEED_CONTENT_ROUTES.projects.label} publishing defaults exact`,
    placementDefaultsMatch(projectsDefaults, PROJECT_PUBLISHING_PLACEMENTS) &&
    (projectsDefaults as any).enabled === true &&
      (projectsDefaults as any).googlePhotos?.enabled === true &&
      (projectsDefaults as any).googleUpdates?.enabled === false &&
      (projectsDefaults as any).facebookFeed?.enabled === true &&
      (projectsDefaults as any).instagramFeed?.enabled === true &&
      (projectsDefaults as any).linkedinFeed?.enabled === true,
  );

  const navigation = await payload.findGlobal({
    slug: 'navigation',
    depth: 2,
    overrideAccess: true,
  });
  const navItems = (navigation as any).items ?? [];
  const navLabel = (item: any) => plain(item?.link?.label);
  const navLinks = navItems.map((item: any) => ({
    label: navLabel(item),
    type: item?.link?.type,
    section: item?.link?.section,
  }));
  check(
    'navigation labels exact',
    JSON.stringify(navLinks.map((item: any) => item.label)) ===
      JSON.stringify([
        SEED_CONTENT_ROUTES.services.label,
        SEED_CONTENT_ROUTES.projects.label,
        'Visit Us',
        'About',
        'Our Process',
        SEED_CONTENT_ROUTES.testimonials.label,
        SEED_CONTENT_ROUTES.posts.label,
        SEED_CONTENT_ROUTES.faqs.label,
      ]),
  );
  check(
    'navigation link kinds exact',
    JSON.stringify(navLinks.map((item: any) => item.type)) ===
      JSON.stringify(['section', 'section', 'internal', 'internal', 'internal', 'section', 'section', 'section']),
  );
  const navCta = (navigation as any).ctaLink;
  const navCtaId =
    typeof navCta?.internal?.value === 'object'
      ? navCta.internal.value?.id
      : navCta?.internal?.value;
  check(
    'navigation CTA exact',
    Boolean(navCta?.enabled) &&
      plain(navCta?.label) === 'Book now' &&
      String(navCtaId) === String(contact?.id),
  );
  const footer = await payload.findGlobal({
    slug: 'footer',
    depth: 2,
    overrideAccess: true,
  });
  const footerColumns = (footer as any).columns ?? [];
  const footerItemLabels = footerColumns.map((column: any) =>
    column.items?.map((item: any) => plain(item?.link?.label)),
  );
  check(
    'footer columns exact',
    JSON.stringify(footerColumns.map((column: any) => column.label)) ===
      JSON.stringify(['Services', 'Explore', 'Get in touch']) &&
      JSON.stringify(footerItemLabels) ===
        JSON.stringify([
          SERVICES.map((service) => service.title),
          ['Visit', 'About', SEED_CONTENT_ROUTES.projects.label, 'Our Process', SEED_CONTENT_ROUTES.testimonials.label, SEED_CONTENT_ROUTES.posts.label, SEED_CONTENT_ROUTES.faqs.label],
          ['Contact', 'Privacy Policy', 'Terms of Service'],
        ]),
  );
  check(
    'footer tagline and bottom links exact',
    (footer as any).tagline === 'A tailoring and embroidery shop in Charlottetown.' &&
      JSON.stringify(((footer as any).bottomLinks ?? []).map((item: any) => plain(item?.link?.label))) ===
        JSON.stringify(['Accessibility', 'Sitemap']),
  );

  const linkTarget = (item: any) =>
    item?.link ? (normalizedLink(item.link, pathById)?.target ?? null) : null;
  const navCtaTarget = navCta
    ? (normalizedLink(navCta, pathById)?.target ?? null)
    : null;
  const navTargetsActual = navItems.map(linkTarget);
  const navTargetsExpected = [
    'section:services',
    'section:projects',
    '/where-we-work',
    '/about',
    '/process',
    'section:testimonials',
    'section:posts',
    'section:faqs',
  ];
  check(
    'navigation destinations exact',
    stableStringify(navTargetsActual) ===
      stableStringify(navTargetsExpected) &&
      stableStringify(navItems[0]?.children?.map(linkTarget)) ===
        stableStringify(
          SERVICES.map(
            (service) => `/${SEED_CONTENT_ROUTES.services.slug}/${service.slug}`,
          ),
        ) &&
      stableStringify(navItems[0]?.children?.map((item: any) => plain(item?.link?.label))) ===
        stableStringify(SERVICES.map((service) => service.title)) &&
      navCtaTarget === '/contact',
    firstDifference(navTargetsActual, navTargetsExpected) ?? '',
  );

  const footerTargets = footerColumns.map((column: any) =>
    column.items?.map(linkTarget),
  );
  check(
    'footer destinations exact',
    stableStringify(footerTargets) ===
      stableStringify([
        SERVICES.map(
          (service) => `/${SEED_CONTENT_ROUTES.services.slug}/${service.slug}`,
        ),
        [
          '/where-we-work',
          '/about',
          'section:projects',
          '/process',
          'section:testimonials',
          'section:posts',
          'section:faqs',
        ],
        ['/contact', '/privacy', '/terms'],
      ]) &&
      stableStringify(
        ((footer as any).bottomLinks ?? []).map(linkTarget),
      ) === stableStringify(['/accessibility', '/sitemap']),
  );
  check(
    'footer contact exact',
    stableStringify(
      normalizeSeed(
        sectionsToLexical(
          [{ paragraphs: [[{ macro: 'email' }], [{ macro: 'phone' }]] }],
          macroMap,
        ),
      ),
    ) ===
      stableStringify(normalizeSeed((footer as any).contact)),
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
