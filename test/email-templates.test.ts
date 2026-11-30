import assert from 'node:assert/strict';
import test from 'node:test';
import { contactAdminHtml, contactCustomerHtml } from '@yourweb/core/payload/seed/forms';

test('contact emails show the optional preferred date and time', () => {
  for (const html of [contactAdminHtml, contactCustomerHtml]) {
    assert.match(html, /\{\{#if preferredDate\}\}/);
    assert.match(html, /\{\{#if preferredTime\}\}/);
    assert.match(html, /\{\{formatDate preferredDate\}\}/);
    assert.match(html, /\{\{formatTime preferredTime\}\}/);
  }
});

test('contact emails use the shared branded shell', () => {
  for (const html of [contactAdminHtml, contactCustomerHtml]) {
    assert.match(html, /<!doctype html>/);
    assert.match(html, /class="email-header"/);
    assert.match(html, /class="email-footer"/);
    assert.doesNotMatch(html, /email-tight/);
  }
});
