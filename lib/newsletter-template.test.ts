import assert from 'node:assert/strict';
import test from 'node:test';
import { SUBSCRIBER_EMAIL_HTML } from './seed/email';
import {
  renderSubscriberEmailHtml,
  type SubscriberEmailTokens,
} from './newsletter/template';

const tokens: SubscriberEmailTokens = {
  articleUrl: 'https://example.com/threads/a-new-issue',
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

test('the seeded subscriber email is a complete document with Thread tokens', () => {
  assert.match(SUBSCRIBER_EMAIL_HTML, /<!doctype html>/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /<html lang="en">/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /Your Seamstress/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /\{\{title\}\}/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /\{\{content\}\}/);
  assert.match(SUBSCRIBER_EMAIL_HTML, /\{\{unsubscribeUrl\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{header\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{footer\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{label\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{hero\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{brand\}\}/);
  assert.doesNotMatch(SUBSCRIBER_EMAIL_HTML, /\{\{socialLinks\}\}/);

  const html = renderSubscriberEmailHtml(SUBSCRIBER_EMAIL_HTML, tokens);
  assert.match(html, /A new issue/);
  assert.match(html, /Issue body/);
  assert.doesNotMatch(html, /\{\{/);
});

test('subscriber email tokens are replaced', () => {
  const html = renderSubscriberEmailHtml('<h1>{{title}}</h1>{{content}}', tokens);

  assert.equal(html, '<h1>A new issue</h1><p>Issue body</p>');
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
