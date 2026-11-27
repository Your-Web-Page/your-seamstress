import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CONSENT_COOKIE_NAME,
  CONSENT_MAX_AGE_DAYS,
  CONSENT_MAX_AGE_SECONDS,
  parseConsentCookie,
  serializeConsentCookie,
} from './consent';

test('stores analytics consent in a first-party cookie for one year', () => {
  assert.equal(CONSENT_MAX_AGE_DAYS, 365);
  assert.equal(CONSENT_MAX_AGE_SECONDS, 31_536_000);

  const cookie = serializeConsentCookie('granted', true);
  assert.equal(
    cookie,
    `${CONSENT_COOKIE_NAME}=granted; Path=/; Max-Age=31536000; SameSite=Lax; Secure`,
  );
  assert.equal(
    serializeConsentCookie('denied'),
    `${CONSENT_COOKIE_NAME}=denied; Path=/; Max-Age=31536000; SameSite=Lax`,
  );
});

test('reads only a known analytics consent choice from cookies', () => {
  assert.equal(parseConsentCookie(`theme=dark; ${CONSENT_COOKIE_NAME}=granted; other=value`), 'granted');
  assert.equal(parseConsentCookie(`${CONSENT_COOKIE_NAME}=denied`), 'denied');
  assert.equal(parseConsentCookie('theme=dark'), null);
  assert.equal(parseConsentCookie(`${CONSENT_COOKIE_NAME}=unknown`), null);
});
