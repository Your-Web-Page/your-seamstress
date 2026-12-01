import assert from 'node:assert/strict';
import test from 'node:test';
import { Posts } from '@/collections/Posts';
import { postsEditor } from '@/collections/posts/editor';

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

test('the posts editor keeps site blocks and the macro block in one lexical feature', () => {
  const collection = (slug: string) => ({
    slug,
    fields: [],
    admin: { enableRichTextLink: false, enableRichTextUpload: false },
  });
  const adapter = (postsEditor() as any)({
    defaultFeatures: [],
    config: {
      collections: [
        'media',
        'macros',
        'pages',
        'posts',
        'services',
        'projects',
        'post-categories',
        'faq-categories',
        'testimonial-sources',
        'testimonials',
        'faqs',
        'navigation',
        'footer',
        'users',
        'form-uploads',
      ].map(collection),
      i18n: { translations: {} },
      blocks: [],
    },
  });
  const blocksFeatures = adapter.features.filter((feature: any) => feature.key === 'blocks');
  assert.equal(blocksFeatures.length, 1, 'Payload keeps only one blocks feature');
  const props = blocksFeatures[0].serverFeatureProps;
  assert.deepEqual(
    props.blocks.map((block: any) => block.slug),
    ['mediaBlock', 'linkBlock'],
  );
  assert.deepEqual(
    props.inlineBlocks.map((block: any) => block.slug),
    ['macro'],
  );
});
