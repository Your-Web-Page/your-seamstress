import assert from 'node:assert/strict';
import test from 'node:test';
import { MACROS } from '@yourweb/core/payload/seed/macros';
import { SUBSCRIBER_EMAIL_HTML } from '@yourweb/core/payload/seed/email';
import {
  buildSectionEmailTokens,
  renderSubscriberEmailHtml,
  type SubscriberEmailTokens,
} from '@yourweb/core/lib/posts/template';

const sectionTokens = buildSectionEmailTokens({
  projects: {
    label: 'Our Crafts',
    singularLabel: 'Our Craft',
    pluralLabel: 'Our Crafts',
    slug: 'our-crafts',
  },
  posts: {
    label: 'Threads',
    singularLabel: 'Thread',
    pluralLabel: 'Threads',
    slug: 'threads',
  },
  services: {
    label: 'Services',
    singularLabel: 'Service',
    pluralLabel: 'Services',
    slug: 'services',
  },
  testimonials: {
    label: 'Testimonials',
    singularLabel: 'Testimonial',
    pluralLabel: 'Testimonials',
    slug: 'testimonials',
  },
  faqs: {
    label: 'Good to Knows',
    singularLabel: 'Good to Know',
    pluralLabel: 'Good to Knows',
    slug: 'good-to-knows',
  },
});

const tokens: SubscriberEmailTokens = {
  ...sectionTokens,
  articleUrl: 'https://example.com/posts/a-new-issue',
  content: '<p>Issue body</p>',
  excerpt: 'A short issue excerpt',
  heroAlt: 'Issue image',
  heroUrl: 'https://example.com/issue.jpg',
  publishDate: 'July 1, 2026',
  title: 'A new issue',
  unsubscribeUrl: 'https://example.com/unsubscribe',
};

test('a blank subscriber email renders nothing without a fallback', () => {
  assert.equal(renderSubscriberEmailHtml('', tokens), '');
});

test('the seeded subscriber email is a complete document with Post tokens', () => {
  assert.match(SUBSCRIBER_EMAIL_HTML, /<!doctype html>/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /<html lang="en">/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /\{\{title\}\}/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /\{\{content\}\}/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /\{\{unsubscribeUrl\}\}/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /\{\{post-display-name\}\}/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /\{\{post-plural\}\}/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /\{\{post-singular\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, />Threads \//);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /subscribed to Threads/);
  for (const macro of MACROS) {
    assert.ok(
      SUBSCRIBER_EMAIL_HTML.includes(`{{macros-${macro.key}}}`),
      `the seeded email should use the ${macro.key} macro`,
    );
  }
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{header\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{footer\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{label\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{hero\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{brand\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{socialLinks\}\}/);

  const macros = Object.fromEntries(
    MACROS.map((macro) => [
      macro.key,
      { key: macro.key, value: macro.value, url: macro.link?.url ?? null },
    ]),
  );
  const html = renderSubscriberEmailHtml(SUBSCRIBER_EMAIL_HTML, tokens, macros);
  assert.match(html, /A new issue/);
  assert.match(html, /Issue body/);
  for (const macro of MACROS) {
    assert.ok(html.includes(macro.value), `the rendered email should include ${macro.key}`);
  }
  // Footer social profiles are macros: the label is the value, the link is the URL.
  assert.match(html, /href="https:\/\/www\.facebook\.com\/people\/Your-Seamstress\/61575495053065"[^>]*>Facebook<\/a>/);
  assert.match(html, /href="https:\/\/www\.instagram\.com\/your\.seamstress\/"[^>]*>Instagram<\/a>/);
  assert.match(html, />Yelp<\/a>/);
  assert.match(html, />Google<\/a>/);
  assert.doesNotMatch(html, /\{\{/);
});

test('subscriber email tokens are replaced', () => {
  const html = renderSubscriberEmailHtml('<h1>{{title}}</h1>{{content}}', tokens);

  assert.equal(html, '<h1>A new issue</h1><p>Issue body</p>');
});

test('subscriber email replaces Post section metadata tokens', () => {
  const html = renderSubscriberEmailHtml(
    '<p>{{post-display-name}} / {{post-singular}} / {{post-plural}} / {{post-slug}}</p>',
    tokens,
  );

  assert.equal(html, '<p>Threads / Thread / Threads / threads</p>');
});

test('subscriber email replaces Testimonials section metadata tokens', () => {
  const html = renderSubscriberEmailHtml(
    '<p>{{testimonial-display-name}} / {{testimonial-singular}} / {{testimonial-plural}} / {{testimonial-slug}}</p>',
    tokens,
  );

  assert.equal(html, '<p>Testimonials / Testimonial / Testimonials / testimonials</p>');
});

test('subscriber email does not add a footer automatically', () => {
  const html = renderSubscriberEmailHtml('<p>{{title}}</p>', tokens);

  assert.equal(html, '<p>A new issue</p>');
});

test('unknown tokens are left untouched', () => {
  const html = renderSubscriberEmailHtml('<p>{{title}} {{unknown}}</p>', tokens);

  assert.equal(html, '<p>A new issue {{unknown}}</p>');
});

test('subscriber email resolves macro tokens', () => {
  const html = renderSubscriberEmailHtml(
    '<p>{{macros-phone}} / {{macros-missing}}</p>',
    tokens,
    {
      phone: {
        key: 'phone',
        value: '902 & 315',
      },
    },
  );

  assert.equal(html, '<p>902 &amp; 315 / {{macros-missing}}</p>');
});
