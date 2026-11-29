import assert from 'node:assert/strict';
import test from 'node:test';
import Handlebars from 'handlebars';
import { renderEmailMacros, renderEmailMacrosText } from '../src/lib/email/macros';
import type { MacroMap } from '../src/lib/macros/macros';
import { contactCustomerHtml } from '../src/payload/seed/forms';

const macros: MacroMap = {
  email: {
    key: 'email',
    value: 'info@example.com',
  },
  phone: {
    key: 'phone',
    value: '902 & 315',
  },
};

test('email macros are expanded in HTML and escaped', () => {
  assert.equal(
    renderEmailMacros('<p>{{macros-phone}} / {{macros-email}}</p>', macros),
    '<p>902 &amp; 315 / info@example.com</p>',
  );
});

test('email macro text fields are expanded without HTML escaping', () => {
  assert.equal(
    renderEmailMacrosText('Call {{macros-phone}}', macros),
    'Call 902 & 315',
  );
});

test('unknown email macros are left untouched', () => {
  assert.equal(
    renderEmailMacros('<p>{{macros-missing}}</p>', macros),
    '<p>{{macros-missing}}</p>',
  );
});

test('seeded form email macros resolve before Handlebars', () => {
  const html = Handlebars.compile(renderEmailMacros(contactCustomerHtml, macros))({
    message: 'Please shorten a hem.',
    name: 'Ada',
    type: 'Alterations',
  });

  assert.match(html, /tel:902 &amp; 315/);
  assert.match(html, /mailto:info@example\.com/);
  assert.doesNotMatch(html, /\{\{macros-/);
});
