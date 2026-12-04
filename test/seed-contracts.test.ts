import assert from 'node:assert/strict';
import test from 'node:test';
import { COMPANY } from '@/content/seed/company';
import { FORM_COUNT, contactAdminHtml, contactCustomerHtml, seedForms } from '@/content/seed/forms';
import { seedSettings, SETTINGS_SEO } from '@/content/seed/globals';
import { MACROS, getSeedMacroMap, seedMacros } from '@/content/seed/macros';
import { PAGE_BLUEPRINTS, SECTION_PAGE_BLUEPRINTS } from '@/content/seed/pages';
import { POSTS } from '@/content/seed/posts';
import { PROJECTS } from '@/content/seed/projects';
import { SERVICES } from '@/content/seed/services';

test('seed macros have unique keys and complete values', () => {
  assert.ok(MACROS.length > 0);
  assert.equal(new Set(MACROS.map((macro) => macro.key)).size, MACROS.length);

  for (const macro of MACROS) {
    assert.ok(macro.key.trim());
    assert.ok(macro.title.trim());
    assert.ok(macro.value.trim());
    if (macro.link) assert.match(macro.link.url, /^(https?:|mailto:|tel:|\/)/);
  }
});

test('seedMacros creates each seed macro and getSeedMacroMap indexes them', async () => {
  const created: any[] = [];
  const payload: any = {
    create: async (args: any) => {
      created.push(args);
      return { id: String(created.length), ...args.data };
    },
    find: async () => ({
      docs: MACROS.map((macro, index) => ({
        id: String(index + 1),
        ...macro,
        link: macro.link ? { url: macro.link.url, newTab: macro.link.newTab } : undefined,
      })),
    }),
  };

  assert.equal(await seedMacros(payload), MACROS.length);
  assert.equal(created.length, MACROS.length);
  for (const entry of created) assert.equal(entry.collection, 'macros');

  const map = await getSeedMacroMap(payload);
  assert.deepEqual(
    Object.keys(map).sort(),
    MACROS.map((macro) => macro.key).sort(),
  );
  for (const macro of MACROS) {
    assert.equal(map[macro.key].value, macro.value);
    if (macro.link) assert.equal(map[macro.key].url, macro.link.url);
  }
});

test('seedSettings uses complete seeded content', async () => {
  const settingsUpdates: any[] = [];

  const settingsPayload: any = {
    updateGlobal: async (args: any) => {
      settingsUpdates.push(args);
      return args.data;
    },
  };

  await seedSettings(settingsPayload);

  const settings = settingsUpdates[0];
  assert.equal(settings.slug, 'settings');
  assert.equal(settings.data.brand, '{{macros-site-name}}');
  assert.equal(settings.data.seoName, '{{macros-site-name}}');
  assert.equal(MACROS.find((macro) => macro.key === 'site-name')?.value, COMPANY.brand);
  assert.equal(settings.data.legal.entity, '{{macros-legal-name}}');
  assert.equal(settings.data.legal.copyrightHolder, '{{macros-legal-name}}');
  assert.equal(settings.data.domain, COMPANY.domain);
  assert.equal(settings.data.location.city, COMPANY.location.city);
  assert.deepEqual(settings.data.social, COMPANY.social);
  const routes = settings.data.contentRoutes;
  for (const key of ['projects', 'posts', 'services', 'testimonials', 'faqs'] as const) {
    assert.ok(routes[key].label.trim(), `${key} public label`);
    assert.ok(routes[key].singularLabel.trim(), `${key} singular label`);
    assert.ok(routes[key].pluralLabel.trim(), `${key} plural label`);
    assert.match(routes[key].slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${key} slug`);
    assert.equal(routes[key].enabled, true, `${key} visibility`);
  }
  assert.deepEqual(
    {
      posts: [routes.posts.singularLabel, routes.posts.pluralLabel],
      projects: [routes.projects.singularLabel, routes.projects.pluralLabel],
      services: [routes.services.singularLabel, routes.services.pluralLabel],
      testimonials: [routes.testimonials.singularLabel, routes.testimonials.pluralLabel],
      faqs: [routes.faqs.singularLabel, routes.faqs.pluralLabel],
    },
    {
      posts: ['Thread', 'Threads'],
      projects: ['From the Shop', 'From the Shop'],
      services: ['Service', 'Services'],
      testimonials: ['Kind Word', 'Kind Words'],
      faqs: ['FAQ', 'FAQs'],
    },
  );
  assert.deepEqual(
    {
      projects: routes.projects.slug,
      posts: routes.posts.slug,
      testimonials: routes.testimonials.slug,
      faqs: routes.faqs.slug,
    },
    {
      projects: 'from-the-shop',
      posts: 'threads',
      testimonials: 'kind-words',
      faqs: 'faqs',
    },
  );
  const routeSlugs = Object.values(routes).map((route: any) => route.slug);
  assert.equal(new Set(routeSlugs).size, routeSlugs.length);

  assert.ok(settings.data.keywords.length > 0);
  for (const entry of settings.data.keywords) assert.ok(entry.keyword.trim());
});

test('the home page seed includes a review invitation block with links', () => {
  const home = PAGE_BLUEPRINTS.find((page) => page.slug === 'home');
  assert.ok(home, 'home page blueprint');
  const review = home.layout.find((block) => block.blockType === 'reviewInvite');
  assert.ok(review, 'review invitation block');
  assert.ok(review.heading.trim());
  assert.ok(review.description.trim());
  assert.ok(review.buttonLabel.trim());
  assert.equal(review.secondaryLink.enabled, true);
  assert.match(review.secondaryLink.url, /^\//);
  assert.equal(
    review.links.find((item: any) => item.link.label === 'Google')?.link.url,
    COMPANY.reviews.google,
  );
  assert.equal(
    review.links.find((item: any) => item.link.label === 'Facebook')?.link.url,
    COMPANY.social.facebook,
  );
  assert.equal(
    review.links.find((item: any) => item.link.label === 'Yelp')?.link.url,
    COMPANY.social.yelp,
  );
  for (const item of review.links) {
    assert.ok(item.link.label.trim());
    assert.match(item.link.url, /^https?:\/\//);
  }
});

test('seedForms creates valid forms with wired contact emails', async () => {
  const created: any[] = [];
  const payload: any = {
    create: async (args: any) => {
      const doc = { id: `form-${created.length + 1}`, ...args.data };
      created.push({ ...args, doc });
      return doc;
    },
  };

  const result = await seedForms(payload);
  assert.equal(result.count, FORM_COUNT);
  assert.equal(created.length, FORM_COUNT);

  const contact = created.find((entry) => entry.data.title === 'Contact');
  assert.ok(contact, 'contact form');
  assert.equal(result.contactFormId, contact.doc.id);

  for (const entry of created) {
    const form = entry.data;
    assert.ok(form.title.trim(), 'form title');
    assert.ok(form.submitButtonLabel.trim(), `${form.title} submit label`);
    assert.ok(form.confirmationMessage?.root, `${form.title} confirmation`);
    assert.ok(Array.isArray(form.fields) && form.fields.length > 0, `${form.title} fields`);
    assert.ok(Array.isArray(form.emails) && form.emails.length > 0, `${form.title} emails`);

    for (const field of form.fields) {
      assert.ok(field.name.trim(), `${form.title} field name`);
      assert.ok(field.label.trim(), `${form.title} field label`);
      assert.ok(field.blockType, `${form.title} field type`);
    }

    for (const email of form.emails) {
      assert.ok(email.emailTo.trim(), `${form.title} email recipient`);
      assert.ok(email.emailFrom.trim(), `${form.title} email sender`);
      assert.ok(email.subject.trim(), `${form.title} email subject`);
      assert.match(email.htmlMessage, /<!doctype html>/);
    }
  }

  const fieldNames = new Set(contact.data.fields.map((field: any) => field.name));
  for (const name of ['name', 'email', 'message']) {
    assert.ok(fieldNames.has(name), `contact form field ${name}`);
  }

  const htmlMessages = contact.data.emails.map((email: any) => email.htmlMessage);
  assert.ok(htmlMessages.includes(contactAdminHtml));
  assert.ok(htmlMessages.includes(contactCustomerHtml));
});

test('seed copy names the business through macros only', () => {
  const authored = JSON.stringify({
    pages: PAGE_BLUEPRINTS,
    sectionPages: SECTION_PAGE_BLUEPRINTS,
    services: SERVICES.map((service) => [service.metaTitle, service.metaDescription]),
    projects: PROJECTS.map((project) => [project.metaTitle, project.metaDescription]),
    posts: POSTS.map((post) => [post.metaTitle, post.metaDescription]),
    settingsSeo: SETTINGS_SEO,
  });

  // COMPANY is the single source: no copy may spell either name out itself.
  assert.equal(authored.includes(COMPANY.brand), false, 'site name is hardcoded');
  assert.equal(authored.includes(COMPANY.seoName), false, 'SEO name is hardcoded');
  assert.equal(authored.includes(COMPANY.legal.entity), false, 'legal name is hardcoded');
  assert.equal(authored.includes('{{macros-brand}}'), false, 'legacy brand macro is not used');
  assert.ok(authored.includes('{{macros-site-name}}'), 'site name macro is used');
  assert.ok(authored.includes('{{macros-legal-name}}'), 'legal name macro is used');

  const home = PAGE_BLUEPRINTS.find((page) => page.slug === 'home');
  assert.equal(home?.meta.title.includes('{{macros-site-name}}'), true);
  assert.equal(home?.layout[0].title, '{{macros-legal-name}}');

  const privacy = PAGE_BLUEPRINTS.find((page) => page.slug === 'privacy');
  const terms = PAGE_BLUEPRINTS.find((page) => page.slug === 'terms');
  assert.equal(JSON.stringify(privacy).includes('{{macros-legal-name}}'), true);
  assert.equal(JSON.stringify(terms).includes('{{macros-legal-name}}'), true);
});
