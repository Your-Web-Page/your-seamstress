import assert from 'node:assert/strict';
import test from 'node:test';
import { Macros } from '../payload/collections/Macros';
import { Newsletter } from '../payload/collections/Newsletter';
import { NewsletterCategories } from '../payload/collections/NewsletterCategories';
import { Subscribers } from '../payload/collections/Subscribers';
import { stampPublishDate, stampThreadAuthor } from '../payload/collections/newsletter/hooks';
import {
  makeSlugHook,
  slugField,
  toPageSlug,
  toSlug,
  validatePageSlug,
} from '../payload/fields/slug';
import { urlField } from '../payload/fields/urlField';

function firstHook(value: unknown): any {
  return Array.isArray(value) ? value[0] : value;
}

test('slugs normalise title punctuation and nested page paths', () => {
  assert.equal(toSlug('  Café & Co.  '), 'caf-co');
  assert.equal(toSlug('One___Two --- Three'), 'one-two-three');
  assert.equal(toPageSlug('/About / Our Team/'), 'about/our-team');
  assert.equal(toPageSlug('///'), '');
});

test('page slugs reserve existing public routes and invalid segments', () => {
  assert.equal(validatePageSlug('about'), true);
  assert.equal(validatePageSlug('about/team'), true);
  assert.equal(validatePageSlug('services'), true);
  assert.match(String(validatePageSlug('preview')), /reserved/);
  assert.match(String(validatePageSlug('api/admin')), /reserved/);
  assert.match(String(validatePageSlug('services/tailoring')), /reserved/);
  assert.match(String(validatePageSlug('gallery/dress')), /reserved/);
  assert.match(String(validatePageSlug('threads/spring')), /reserved/);
  assert.match(String(validatePageSlug('about//team')), /non-empty/);
});

test('makeSlugHook generates and preserves slugs', () => {
  const hook = makeSlugHook('title');
  const created = hook({ data: { title: 'A New Page' }, originalDoc: null } as any) as any;
  assert.equal(created.slug, 'a-new-page');

  const existing = hook({
    data: { title: 'Changed title', slug: 'kept-slug' },
    originalDoc: { slug: 'kept-slug' },
  } as any) as any;
  assert.equal(existing.slug, 'kept-slug');

  const nested = makeSlugHook('title', true);
  const nestedResult = nested({ data: { title: 'About / Our Team' }, originalDoc: null } as any) as any;
  assert.equal(nestedResult.slug, 'about/our-team');
});

test('nested slug hooks reject reserved page paths', () => {
  const hook = makeSlugHook('title', true);
  assert.throws(
    () => hook({ data: { title: 'Preview / Draft' }, originalDoc: null, req: {} } as any),
    (error: any) => /reserved/.test(error?.cause?.errors?.[0]?.message || ''),
  );
});

test('slugField exposes the shared admin control', () => {
  const field = slugField('title');
  assert.equal(field.name, 'slug');
  assert.equal(field.type, 'text');
  assert.equal(field.required, true);
  assert.equal(field.unique, true);
  assert.equal(field.index, true);
  assert.equal(field.admin?.position, 'sidebar');
  assert.equal((field.admin?.components?.Field as any).path, '@/payload/components/SlugField#SlugField');
  assert.deepEqual((field.admin?.components?.Field as any).clientProps, {
    watchField: 'title',
    allowNested: false,
  });
});

test('urlField accepts supported links and rejects protocols and network paths', () => {
  const field = urlField({ name: 'website' });
  const validate = field.validate as (value: unknown) => unknown;

  assert.equal(validate(''), true);
  assert.equal(validate('/contact'), true);
  assert.equal(validate('https://example.com'), true);
  assert.equal(validate('mailto:info@example.com'), true);
  assert.equal(validate('tel:+19023153691'), true);
  assert.equal(validate('javascript:alert(1)'), 'Enter a full URL, a site path, a mailto: address or a tel: number.');
  assert.equal(validate('//evil.example.com'), 'Enter a full URL, a site path, a mailto: address or a tel: number.');
});

test('macro validation normalises keys and syncs contact links', async () => {
  const hook = firstHook(Macros.hooks?.beforeValidate);
  const result = await hook({
    data: {
      key: ' Phone ',
      value: '902-555-0100',
      link: { url: 'tel:+19023153691', newTab: false },
    },
  });

  assert.equal(result.key, 'phone');
  assert.equal(result.link.url, 'tel:+19025550100');

  const email = await hook({
    data: {
      key: 'EMAIL',
      value: 'new@example.com',
      link: { url: 'mailto:old@example.com' },
    },
  });
  assert.equal(email.key, 'email');
  assert.equal(email.link.url, 'mailto:new@example.com');
});

test('publishing a draft stamps an Atlantic publication date', async () => {
  const data: any = { _status: 'published' };
  const result: any = await stampPublishDate({
    data,
    operation: 'update',
    originalDoc: { _status: 'draft' },
    req: {},
  } as any);

  assert.match(result.isoDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(result.publishDate.length > 0);
});

test('publication date editing and non-publishing updates are preserved', async () => {
  const edited: any = { _status: 'published', isoDate: '2026-01-02' };
  const editedResult: any = await stampPublishDate({
    data: edited,
    operation: 'update',
    originalDoc: { _status: 'draft', isoDate: '2026-01-01' },
    req: {},
  } as any);
  assert.equal(editedResult.isoDate, '2026-01-02');

  const unchanged: any = { _status: 'draft' };
  const unchangedResult: any = await stampPublishDate({
    data: unchanged,
    operation: 'update',
    originalDoc: { _status: 'draft' },
    req: {},
  } as any);
  assert.equal(unchangedResult.isoDate, undefined);
});

test('new Threads receive the signed-in author but edits do not', async () => {
  const created: any = {};
  const createdResult: any = await stampThreadAuthor({
    data: created,
    operation: 'create',
    req: { user: { id: 'user-1' } },
  } as any);
  assert.equal(createdResult.author, 'user-1');

  const existing: any = { author: 'user-2' };
  const existingResult: any = await stampThreadAuthor({
    data: existing,
    operation: 'update',
    req: { user: { id: 'user-1' } },
  } as any);
  assert.equal(existingResult.author, 'user-2');
});

test('Thread collections use the Thread labels and required subscriber tokens', () => {
  assert.deepEqual(Newsletter.labels, { singular: 'Thread', plural: 'Threads' });
  assert.deepEqual(NewsletterCategories.labels, {
    singular: 'Thread Topic',
    plural: 'Thread Topics',
  });

  const tokenField = Subscribers.fields.find(
    (field): field is any => typeof field === 'object' && (field as any).name === 'unsubscribeToken',
  );
  assert.ok(tokenField);
  assert.equal(tokenField.admin.hidden, true);
  assert.equal(tokenField.unique, true);
  assert.equal(tokenField.defaultValue().length, 64);
});
