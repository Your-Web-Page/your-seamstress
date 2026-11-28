import assert from 'node:assert/strict';
import test from 'node:test';
import { accessibilityBlockToContent } from './lexical/legacy-blocks';
import { lexicalToPlainText } from './lexical/text';
import { textToLexical } from './seed/lexical';
import { PAGE_BLUEPRINTS } from './seed/pages';

test('a saved accessibility block is read as a content block', () => {
  const converted = accessibilityBlockToContent({
    id: 'legacy-accessibility',
    blockType: 'accessibility',
    commitmentHeading: textToLexical('Our promise'),
    commitment: textToLexical('Everyone should be able to use the site.'),
    featuresHeading: textToLexical('What is in place'),
    features: [{ text: textToLexical('Keyboard navigation') }, { text: textToLexical('Visible focus') }],
    limitationsHeading: textToLexical('Known limitations'),
    limitations: [{ text: textToLexical('Third-party map') }],
    feedbackHeading: textToLexical('Feedback'),
    feedback: textToLexical('Tell us what got in the way.'),
    reviewedLabel: textToLexical('Last reviewed'),
    reviewedDate: 'November 2026',
    reviewedNote: textToLexical('Reviewed as the site changes.'),
  });

  assert.equal(converted.blockType, 'content');
  assert.equal(converted.id, 'legacy-accessibility');
  assert.equal(converted.columns, 'one');
  assert.equal(converted.commitment, undefined);
  assert.equal(converted.reviewedDate, undefined);

  const text = lexicalToPlainText(converted.content);
  for (const copy of [
    'Our promise',
    'Everyone should be able to use the site.',
    'What is in place',
    'Keyboard navigation',
    'Visible focus',
    'Known limitations',
    'Third-party map',
    'Feedback',
    'Tell us what got in the way.',
    'Last reviewed',
    'November 2026',
    'Reviewed as the site changes.',
  ]) {
    assert.ok(text.includes(copy), `converted content is missing "${copy}"`);
  }

  const bulletCount = (converted.content.root.children as any[])
    .filter((node) => node.type === 'list')
    .flatMap((node) => node.children).length;
  assert.equal(bulletCount, 3);
});

test('the seeded accessibility page uses a content block, like terms and privacy', () => {
  const page = PAGE_BLUEPRINTS.find((candidate) => candidate.slug === 'accessibility');
  assert.ok(page);
  assert.ok(!page.layout.some((block: any) => block.blockType === 'accessibility'));

  for (const slug of ['accessibility', 'terms', 'privacy']) {
    const candidate = PAGE_BLUEPRINTS.find((item) => item.slug === slug);
    const block = candidate?.layout.find((item: any) => item.blockType === 'content');
    assert.equal(block?.blockType, 'content', `${slug} should use a content block`);
    assert.ok(Array.isArray(block?.content) && block.content.length > 0);
    assert.equal(block?.columns, 'one');
  }
});
