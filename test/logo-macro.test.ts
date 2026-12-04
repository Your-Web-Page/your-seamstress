/** The wordmark's macro is seeded as its own short name. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { COMPANY } from '../src/content/seed/company';
import { MACROS } from '../src/content/seed/macros';

test('the logo macro is seeded with the shop name', () => {
  const logo = MACROS.find((macro) => macro.key === 'logo-name');

  assert.ok(logo, 'the seed must carry the logo-name macro');
  assert.equal(logo.title, 'Logo name');
  assert.equal(logo.value, COMPANY.legal.entity);
  assert.equal(logo.value, 'Your Seamstress');
  // The wordmark has no link target: it is text, not a macro link.
  assert.equal(logo.link, undefined);
});
