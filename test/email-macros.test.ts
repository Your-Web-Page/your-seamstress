import assert from 'node:assert/strict';
import test from 'node:test';
import Handlebars from 'handlebars';
import { renderEmailMacros, renderEmailMacrosText } from '@your-web-page/yourweb-core/lib/email/macros';
import type { MacroMap } from '@your-web-page/yourweb-core/lib/macros/macros';
import { contactCustomerHtml } from '@/content/seed/forms';

const macros: MacroMap = {
  email: {
    key: 'email',
    value: 'info@example.com',
  },
  phone: {
    key: 'phone',
    value: '902 & 315',
  },
  facebook: {
    key: 'facebook',
    value: 'Facebook',
    url: 'https://www.facebook.com/people/Your-Seamstress/61575495053065',
    newTab: true,
  },
  yelp: {
    key: 'yelp',
    value: 'Yelp',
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

test('macro url tokens resolve the link and the label comes from the value', () => {
  assert.equal(
    renderEmailMacros('<a href="{{macros-facebook.url}}">{{macros-facebook}}</a>', macros),
    '<a href="https://www.facebook.com/people/Your-Seamstress/61575495053065">Facebook</a>',
  );
});

test('macro url tokens without a link are left untouched', () => {
  assert.equal(
    renderEmailMacros('<a href="{{macros-yelp.url}}">Yelp</a>', macros),
    '<a href="{{macros-yelp.url}}">Yelp</a>',
  );
});

test('unknown email macros are left untouched', () => {
  assert.equal(
    renderEmailMacros('<p>{{macros-missing}}</p>', macros),
    '<p>{{macros-missing}}</p>',
  );
  assert.equal(
    renderEmailMacros('<p>{{macros-missing.url}}</p>', macros),
    '<p>{{macros-missing.url}}</p>',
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
