import assert from 'node:assert/strict';
import test from 'node:test';
import { COMPANY } from '@/content/seed/company';
import { SUBSCRIBER_EMAIL_HTML } from '@/content/seed/email';
import { FORM_COUNT, contactAdminHtml, contactCustomerHtml, seedForms } from '@/content/seed/forms';
import {
  POST_PUBLISHING_PLACEMENTS,
  PROJECT_PUBLISHING_PLACEMENTS,
  PUBLISHING_DEFAULTS_VERSION,
  seedSettings,
  seedSocial,
} from '@/content/seed/globals';
import { MACROS, getSeedMacroMap, seedMacros } from '@/content/seed/macros';
import { PAGE_BLUEPRINTS } from '@/content/seed/pages';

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

test('the seeded subscriber email references every seed macro', () => {
  for (const macro of MACROS) {
    assert.ok(
      SUBSCRIBER_EMAIL_HTML.includes(`{{macros-${macro.key}}}`),
      `subscriber email is missing ${macro.key}`,
    );
  }
});

test('the seeded subscriber email carries the post image', () => {
  assert.ok(SUBSCRIBER_EMAIL_HTML.includes('{{heroUrl}}'));
  assert.ok(SUBSCRIBER_EMAIL_HTML.includes('{{heroAlt}}'));
  assert.ok(SUBSCRIBER_EMAIL_HTML.includes('{{articleUrl}}'));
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

test('seedSocial and seedSettings use complete seeded content', async () => {
  const socialUpdates: any[] = [];
  const settingsUpdates: any[] = [];

  const socialPayload: any = {
    findGlobal: async () => ({ meta: {} }),
    updateGlobal: async (args: any) => {
      socialUpdates.push(args);
      return args.data;
    },
  };
  const settingsPayload: any = {
    updateGlobal: async (args: any) => {
      settingsUpdates.push(args);
      return args.data;
    },
  };

  await seedSocial(socialPayload);
  await seedSettings(settingsPayload);

  const social = socialUpdates[0];
  assert.equal(social.slug, 'social-integration');
  // Social Integration is only the site-wide switch; the copy moved to the
  // Posts publishing defaults seeded below it.
  assert.deepEqual(social.data.email, { enabled: true });
  const postsDefaults = socialUpdates.find(
    (update) => update.slug === 'publishing-posts',
  );
  assert.ok(postsDefaults, 'Posts publishing defaults');
  assert.equal(postsDefaults.data.email.enabled, true);
  assert.equal(postsDefaults.data.defaultsVersion, PUBLISHING_DEFAULTS_VERSION);
  assert.equal(postsDefaults.data.email.template, SUBSCRIBER_EMAIL_HTML);
  assert.equal(postsDefaults.data.email.fromName, COMPANY.seoName);
  assert.equal(postsDefaults.data.email.fromEmail, COMPANY.email);
  assert.equal(postsDefaults.data.facebookFeed.enabled, true);
  assert.equal(postsDefaults.data.facebookFeed.text, POST_PUBLISHING_PLACEMENTS.facebookFeed.text);
  assert.equal(postsDefaults.data.facebookStory.enabled, true);
  assert.equal(postsDefaults.data.instagramFeed.text, POST_PUBLISHING_PLACEMENTS.instagramFeed.text);
  assert.equal(postsDefaults.data.instagramStory.enabled, true);
  assert.equal(postsDefaults.data.googleUpdates.text, POST_PUBLISHING_PLACEMENTS.googleUpdates.text);
  assert.equal(postsDefaults.data.linkedinFeed.text, POST_PUBLISHING_PLACEMENTS.linkedinFeed.text);

  const projectsDefaults = socialUpdates.find(
    (update) => update.slug === 'publishing-projects',
  );
  assert.ok(projectsDefaults, 'Projects publishing defaults');
  assert.equal(projectsDefaults.data.facebookFeed.enabled, true);
  assert.equal(
    projectsDefaults.data.facebookFeed.text,
    PROJECT_PUBLISHING_PLACEMENTS.facebookFeed.text,
  );
  assert.equal(
    projectsDefaults.data.instagramFeed.text,
    PROJECT_PUBLISHING_PLACEMENTS.instagramFeed.text,
  );
  assert.equal(
    projectsDefaults.data.googlePhotos.text,
    PROJECT_PUBLISHING_PLACEMENTS.googlePhotos.text,
  );
  assert.equal(
    projectsDefaults.data.linkedinFeed.text,
    PROJECT_PUBLISHING_PLACEMENTS.linkedinFeed.text,
  );

  const settings = settingsUpdates[0];
  assert.equal(settings.slug, 'settings');
  assert.equal(settings.data.brand, COMPANY.brand);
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
