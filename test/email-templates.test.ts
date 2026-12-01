import assert from 'node:assert/strict';
import test from 'node:test';
import { contactAdminHtml, contactCustomerHtml } from '@/content/seed/forms';
import { SITE_EMAIL } from '@/content/email/settings';
import { COMPANY } from '@/content/seed/company';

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
    assert.match(html, /\{\{macros-site-name\}\}/);
    assert.doesNotMatch(html, /email-tight/);
  }
});

test('contact emails use the presentation owned by this site', () => {
  for (const html of [contactAdminHtml, contactCustomerHtml]) {
    assert.match(html, new RegExp(SITE_EMAIL.theme.page));
    assert.match(html, new RegExp(SITE_EMAIL.theme.wine));
    assert.match(html, /Alex\+Brush/);
    assert.match(html, /Tailoring &amp; Embroidery|Tailoring & Embroidery/);
  }

  assert.equal(SITE_EMAIL.timeZone, 'America/Halifax');
  assert.equal(COMPANY.email, 'info@yourseamstress.ca');
});
