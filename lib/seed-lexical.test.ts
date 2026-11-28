import assert from 'node:assert/strict';
import test from 'node:test';
import { PAGE_BLUEPRINTS } from './seed/pages';
import { sectionsToLexical, textToLexical } from './seed/lexical';
import { lexicalToPlainText } from './lexical/text';
import { normalizeOptionalLink, resolveLink } from './links';
import { resolveMacrosInValue, type MacroMap } from './macros';

function nodesOfType(value: any, type: string): any[] {
  const nodes: any[] = [];
  const walk = (node: any) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === type) nodes.push(node);
    if (Array.isArray(node.children)) node.children.forEach(walk);
  };
  walk(value?.root ?? value);
  return nodes;
}

function linksIn(value: any): any[] {
  return nodesOfType(value, 'link');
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

test('optional page links hide until enabled and older links stay enabled', () => {
  assert.equal(resolveLink({ enabled: false, type: 'external', url: '/contact' }), null);
  assert.equal(resolveLink({ type: 'external', url: '/contact' })?.href, '/contact');
  assert.deepEqual(normalizeOptionalLink({ type: 'external', url: '/contact' }), {
    type: 'external',
    url: '/contact',
    enabled: true,
  });
  assert.deepEqual(normalizeOptionalLink({ enabled: false, type: 'external', url: '/contact' }), {
    enabled: false,
    type: 'external',
    url: '/contact',
  });
});

test('seed macros become inline blocks that resolve to linked contact details', () => {
  const macros: MacroMap = {
    phone: { id: 'macro-phone', key: 'phone', value: '902-315-3691', url: 'tel:+19023153691' },
    email: { id: 'macro-email', key: 'email', value: 'info@yourseamstress.ca', url: 'mailto:info@yourseamstress.ca' },
    address: {
      id: 'macro-address',
      key: 'address',
      value: '44 Beach Grove Road Unit 3, Charlottetown, PE C1E 1Y5',
      url: 'https://maps.example.com/shop',
    },
    hours: { id: 'macro-hours', key: 'hours', value: '9 AM to 8 PM daily' },
  };

  assert.ok(!/\[\[\s*[a-z0-9_-]+\s*\]\]/i.test(JSON.stringify(PAGE_BLUEPRINTS)));

  for (const slug of ['privacy', 'terms', 'accessibility']) {
    const page = PAGE_BLUEPRINTS.find((candidate) => candidate.slug === slug);
    const block = page?.layout.find((candidate: any) => candidate.blockType === 'content');

    assert.equal(block?.blockType, 'content');
    assert.ok(Array.isArray(block?.content));
    const seeded = sectionsToLexical(block?.content ?? [], macros);
    const stored = lexicalToPlainText(seeded);
    assert.ok(!stored.includes('[['));
    assert.ok(nodesOfType(seeded, 'inlineBlock').length >= 3);

    const resolved = resolveMacrosInValue(seeded, macros);
    const urls = linksIn(resolved).map((link) => link.fields.url);
    assert.ok(urls.includes('mailto:info@yourseamstress.ca'));
    assert.ok(urls.includes('tel:+19023153691'));
    assert.ok(urls.includes('https://maps.example.com/shop'));
  }

  const seeded = textToLexical(['Open ', { macro: 'hours' }, '.'], macros);
  assert.equal(nodesOfType(seeded, 'inlineBlock').length, 1);
  assert.ok(!lexicalToPlainText(seeded).includes('[['));
  const resolved = resolveMacrosInValue(seeded, macros) as typeof seeded;
  const resolvedText = lexicalToPlainText(resolved);
  assert.ok(resolvedText.includes('9 AM to 8 PM daily'));
});
