import test from 'node:test';
import assert from 'node:assert/strict';
import { getSocialLinks } from '@abdulmalik813/yourweb-core/lib/site/social-links';

test('social links include Facebook and skip invalid URLs', () => {
  const links = getSocialLinks({
    facebook: 'https://facebook.com/example',
    instagram: 'javascript:alert(1)',
    linkedin: 'https://www.linkedin.com/company/example',
  });

  assert.deepEqual(
    links.map(({ key, href }) => ({ key, href })),
    [
      { key: 'facebook', href: 'https://facebook.com/example' },
      { key: 'linkedin', href: 'https://www.linkedin.com/company/example' },
    ],
  );
});
