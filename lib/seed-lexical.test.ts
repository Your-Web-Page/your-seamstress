import assert from 'node:assert/strict';
import test from 'node:test';
import { PAGE_BLUEPRINTS } from './seed/pages';
import { sectionsToLexical, textToLexical } from './seed/lexical';

function linksIn(value: any): any[] {
  const links: any[] = [];
  const walk = (node: any) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'link') links.push(node);
    if (Array.isArray(node.children)) node.children.forEach(walk);
  };
  walk(value?.root ?? value);
  return links;
}

test('seeded rich text stores email and phone numbers as mailto and tel links', () => {
  const lexical = textToLexical(
    'Call 902-315-3691 or email info@yourseamstress.ca for help.',
  );
  const links = linksIn(lexical);

  assert.equal(links.length, 2);
  assert.deepEqual(
    links.map((link) => link.fields.url),
    ['tel:+19023153691', 'mailto:info@yourseamstress.ca'],
  );
  assert.deepEqual(
    links.map((link) => link.children[0].text),
    ['902-315-3691', 'info@yourseamstress.ca'],
  );
  assert.ok(links.every((link) => link.fields.linkType === 'custom'));
});

test('seeded sections link contact details inside paragraphs and bullets', () => {
  const lexical = sectionsToLexical([
    { paragraphs: ['Email info@yourseamstress.ca.'] },
    { bullets: ['Call 902-315-3691.'] },
  ]);
  const links = linksIn(lexical);

  assert.deepEqual(
    links.map((link) => link.fields.url),
    ['mailto:info@yourseamstress.ca', 'tel:+19023153691'],
  );
});

test('legal seed pages use rich text with linked contact details', () => {
  for (const slug of ['privacy', 'terms']) {
    const page = PAGE_BLUEPRINTS.find((candidate) => candidate.slug === slug);
    const block = page?.layout.find((candidate: any) => candidate.blockType === 'content');

    assert.equal(block?.blockType, 'content');
    const urls = linksIn(block?.content).map((link) => link.fields.url);
    assert.ok(urls.includes('mailto:info@yourseamstress.ca'));
    assert.ok(urls.includes('tel:+19023153691'));
  }
});
