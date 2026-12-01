import assert from 'node:assert/strict';
import test from 'node:test';
import { Posts } from '@/collections/Posts';

test('the site-owned Posts body still accepts and validates macros', () => {
  const tabs = Posts.fields.find((field) => field.type === 'tabs') as any;
  const content = tabs?.tabs?.[0]?.fields?.find((field: any) => field.name === 'content') as any;

  assert.ok(content, 'Posts content field is missing');
  assert.equal(content.custom?.macroField, 'lexical');
  assert.equal(
    content.editor?.__macroEditor,
    true,
    'postsEditor must advertise the macro block to core validation',
  );
});
