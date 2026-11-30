import assert from 'node:assert/strict';
import test from 'node:test';
import { findMacroReferences } from '@your-web-page/yourweb-core/lib/macros/macro-usage';

const macro = { id: 'macro-phone', key: 'phone' };

test('finds inline macro blocks by record id or populated record', () => {
  const refs = findMacroReferences(
    {
      root: {
        type: 'root',
        children: [
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: 'Call ' },
              { type: 'inlineBlock', fields: { blockType: 'macro', macro: 'macro-phone' } },
              { type: 'inlineBlock', fields: { blockType: 'macro', macro: { id: 'macro-phone' } } },
              { type: 'inlineBlock', fields: { blockType: 'macro', macro: { key: 'phone' } } },
            ],
          },
        ],
      },
    },
    macro,
  );

  assert.equal(refs.length, 3);
});

test('ignores other inline blocks and unrelated macros', () => {
  const refs = findMacroReferences(
    {
      blocks: [
        { type: 'inlineBlock', fields: { blockType: 'macro', macro: 'macro-email' } },
        { type: 'inlineBlock', fields: { blockType: 'link', macro: 'macro-phone' } },
      ],
    },
    macro,
  );

  assert.deepEqual(refs, []);
});
