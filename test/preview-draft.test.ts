import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createPreviewDraftGuard,
  PREVIEW_DRAFT_GUARD,
} from '../src/components/preview/preview-draft';

const ORIGIN = 'https://example.com';

/** A browser whose `location` keeps whatever the guard navigates to. */
function fakeBrowser(input: {
  pathname: string;
  referrer: string;
  idx?: number;
  replaces: string[];
}) {
  return {
    location: {
      pathname: input.pathname,
      search: '',
      hash: '',
      replace: (url: string) => input.replaces.push(url),
    },
    history: { state: { idx: input.idx ?? 0 } },
    document: { referrer: input.referrer ? `${ORIGIN}${input.referrer}` : '' },
  };
}

test('a preview tab that lands on a public page returns to preview once', () => {
  const replaces: string[] = [];
  const guard = createPreviewDraftGuard(fakeBrowser({ pathname: '/services/tailoring', referrer: '/preview/services/tailoring', replaces }));
  assert.equal(guard.check(), true);
  assert.deepEqual(replaces, ['/preview/services/tailoring']);
  // Mounting that page spends the first navigation, so it is not bounced again.
  guard.spend();
  assert.equal(guard.check(), false);
  assert.deepEqual(replaces, ['/preview/services/tailoring']);
});

test('the home page preview maps back to /preview', () => {
  const replaces: string[] = [];
  const guard = createPreviewDraftGuard(fakeBrowser({ pathname: '/', referrer: '/preview', replaces }));
  assert.equal(guard.check(), true);
  assert.deepEqual(replaces, ['/preview']);
});

test('the guard leaves ordinary visits, preview pages and later navigations alone', () => {
  const cases = [
    // A visitor who opened the public site directly, with no preview referrer.
    { pathname: '/services/tailoring', referrer: '' },
    // Following a link inside the preview is already on the preview route.
    { pathname: '/preview/threads', referrer: '/preview/services/tailoring' },
    // Referred from the public site, not from a preview.
    { pathname: '/about', referrer: '/services/tailoring' },
    // A second navigation in a tab that already showed a page is deliberate.
    { pathname: '/about', referrer: '/preview/about', idx: 1 },
  ];
  for (const entry of cases) {
    const replaces: string[] = [];
    const guard = createPreviewDraftGuard(fakeBrowser({ ...entry, replaces }));
    assert.equal(guard.check(), false, JSON.stringify(entry));
    assert.deepEqual(replaces, []);
  }
});

test('the inline guard carries the same rule for the first paint', () => {
  assert.match(PREVIEW_DRAFT_GUARD, /window\.history\.state\.idx===0/);
  assert.match(PREVIEW_DRAFT_GUARD, /document\.referrer/);
  assert.match(PREVIEW_DRAFT_GUARD, /'\/preview'/);
  assert.match(PREVIEW_DRAFT_GUARD, /window\.location\.replace/);
  assert.doesNotMatch(PREVIEW_DRAFT_GUARD, /<\/script>/i);
  assert.doesNotThrow(() => new Function(PREVIEW_DRAFT_GUARD));
});
