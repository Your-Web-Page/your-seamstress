import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_SUBSCRIBER_EMAIL_HTML,
  renderSubscriberEmailHtml,
  SUBSCRIBER_EMAIL_TOKENS,
  type SubscriberEmailTokens,
} from './newsletter/template';

const tokens = {
  ...Object.fromEntries(
    SUBSCRIBER_EMAIL_TOKENS.map((token) => [token, `<${token}>`]),
  ),
  brand: 'Your Seamstress',
  content: '<p>Issue body</p>',
  footer: '<tr><td>footer</td></tr>',
  title: 'A new issue',
  unsubscribeUrl: 'https://example.com/unsubscribe',
} as SubscriberEmailTokens;

test('subscriber email falls back to the built-in template', () => {
  const html = renderSubscriberEmailHtml('', tokens);

  assert.match(html, /A new issue/);
  assert.match(html, /Issue body/);
  assert.match(html, /footer/);
  assert.doesNotMatch(html, /\{\{/);
});

test('custom subscriber email HTML can use tokens', () => {
  const html = renderSubscriberEmailHtml('<h1>{{title}}</h1>{{content}}', tokens);

  assert.equal(html, '<h1>A new issue</h1><p>Issue body</p><tr><td>footer</td></tr>');
});

test('custom subscriber email keeps its own footer without duplication', () => {
  const html = renderSubscriberEmailHtml('{{content}}{{footer}}', tokens);

  assert.equal(html, '<p>Issue body</p><tr><td>footer</td></tr>');
});

test('unknown tokens are left untouched', () => {
  const html = renderSubscriberEmailHtml('{{title}} {{unknown}}{{footer}}', tokens);

  assert.equal(html, 'A new issue {{unknown}}<tr><td>footer</td></tr>');
  assert.match(DEFAULT_SUBSCRIBER_EMAIL_HTML, /\{\{header\}\}/);
});
