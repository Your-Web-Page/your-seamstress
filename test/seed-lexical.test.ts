import assert from 'node:assert/strict';
import test from 'node:test';
import { COMPANY } from '@/content/seed/company';
import { MACROS } from '@/content/seed/macros';
import { PAGE_BLUEPRINTS, seedPages } from '@/content/seed/pages';
import { sectionsToLexical, textToLexical } from '@your-web-page/yourweb-core/payload/seed/lib/lexical';
import { lexicalToPlainText } from '@your-web-page/yourweb-core/lib/lexical/text';
import { resolveLink } from '@your-web-page/yourweb-core/lib/routing/links';
import { resolveMacrosInValue, type MacroMap } from '@your-web-page/yourweb-core/lib/macros/macros';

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

function macroKeysIn(value: any): string[] {
  if (Array.isArray(value)) return value.flatMap(macroKeysIn);
  if (!value || typeof value !== 'object') return [];
  if (typeof value.macro === 'string') return [value.macro];
  return Object.values(value).flatMap(macroKeysIn);
}

function textStringsIn(value: any): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(textStringsIn);
  if (!value || typeof value !== 'object') return [];
  return Object.values(value).flatMap(textStringsIn);
}

function seedMacroMap(): MacroMap {
  return Object.fromEntries(
    MACROS.map((macro, index) => [
      macro.key,
      {
        id: `macro-${index}`,
        key: macro.key,
        value: macro.value,
        ...(macro.link ? { url: macro.link.url } : {}),
      },
    ]),
  );
}

test('seeded text resolves contact macros as mailto and tel links', () => {
  const macros = seedMacroMap();
  const lexical = textToLexical(
    ['Call ', { macro: 'phone' }, ' or email ', { macro: 'email' }, ' for help.'],
    macros,
  );
  const resolved = resolveMacrosInValue(lexical, macros);
  const links = linksIn(resolved);

  assert.equal(links.length, 2);
  assert.deepEqual(
    links.map((link) => link.fields.url),
    [COMPANY.phoneHref, `mailto:${COMPANY.email}`],
  );
  assert.deepEqual(
    links.map((link) => link.children[0].text),
    [COMPANY.phone, COMPANY.email],
  );
  assert.ok(links.every((link) => link.fields.linkType === 'custom'));
});

test('seeded sections resolve contact macros inside paragraphs and bullets', () => {
  const macros = seedMacroMap();
  const lexical = sectionsToLexical(
    [
      { paragraphs: [['Email ', { macro: 'email' }, '.']] },
      { bullets: [['Call ', { macro: 'phone' }, '.']] },
    ],
    macros,
  );
  const resolved = resolveMacrosInValue(lexical, macros);
  const links = linksIn(resolved);

  assert.deepEqual(
    links.map((link) => link.fields.url),
    [`mailto:${COMPANY.email}`, COMPANY.phoneHref],
  );
});

test('review invitation seed uses macro text and rich link URLs', async () => {
  const created: any[] = [];
  const payload: any = {
    create: async (args: any) => {
      created.push(args);
      return { id: `page-${created.length}`, ...args.data };
    },
  };

  assert.equal(await seedPages(payload, null, seedMacroMap()), PAGE_BLUEPRINTS.length);
  const home = created.find((entry) => entry.data.slug === 'home');
  const review = home?.data.layout.find((block: any) => block.blockType === 'reviewInvite');
  assert.ok(review, 'review invitation block');
  assert.equal(typeof review.eyebrow, 'string');
  assert.equal(typeof review.heading, 'string');
  assert.equal(typeof review.description, 'string');
  assert.equal(review.links[0].link.label, 'Google');
  assert.equal(lexicalToPlainText(review.links[0].link.url), COMPANY.reviews.google);
  assert.equal(lexicalToPlainText(review.secondaryLink.url), '/contact');

  const contact = created.find((entry) => entry.data.slug === 'contact');
  const contactHero = contact?.data.layout.find((block: any) => block.blockType === 'hero');
  assert.match(contactHero.lead, /\{\{macros-hours\}\}/);

  const contactCards = contact?.data.layout.find(
    (block: any) => block.blockType === 'cardGrid' && block.source === 'custom',
  );
  assert.ok(contactCards?.cards?.[0]?.description?.root, 'contact card copy stays rich');

  const map = contact?.data.layout.find((block: any) => block.blockType === 'map');
  assert.equal(typeof map?.address, 'string');
  assert.match(map.address, /\{\{macros-address\}\}/);
});

test('optional page links hide only when disabled', () => {
  assert.equal(resolveLink({ enabled: false, type: 'external', url: '/contact' }), null);
  assert.equal(resolveLink({ type: 'external', url: '/contact' })?.href, '/contact');
});

test('seed macros become inline blocks that resolve to seeded values', () => {
  const macros = seedMacroMap();
  const allMacroKeys = macroKeysIn(PAGE_BLUEPRINTS);

  assert.ok(allMacroKeys.length > 0);
  assert.ok(textStringsIn(PAGE_BLUEPRINTS).every((text) => !text.includes('[[')));
  for (const key of allMacroKeys) assert.ok(macros[key], `missing seed macro ${key}`);

  for (const page of PAGE_BLUEPRINTS) {
    for (const block of page.layout.filter((candidate: any) => candidate.blockType === 'content')) {
      if (!Array.isArray(block.content)) continue;

      const seeded = sectionsToLexical(block.content, macros);
      assert.ok(!lexicalToPlainText(seeded).includes('[['));
      assert.ok(nodesOfType(seeded, 'inlineBlock').length === macroKeysIn(block.content).length);

      const resolved = resolveMacrosInValue(seeded, macros);
      assert.equal(nodesOfType(resolved, 'inlineBlock').length, 0);
      const resolvedText = lexicalToPlainText(resolved);
      for (const key of macroKeysIn(block.content)) {
        assert.ok(
          resolvedText.includes(macros[key].value),
          `${page.slug} should resolve the ${key} macro`,
        );
      }
    }
  }

  const macro = MACROS[0];
  const seeded = textToLexical(['Open ', { macro: macro.key }, '.'], macros);
  assert.equal(nodesOfType(seeded, 'inlineBlock').length, 1);
  assert.ok(!lexicalToPlainText(seeded).includes('[['));

  const resolved = resolveMacrosInValue(seeded, macros) as typeof seeded;
  assert.ok(lexicalToPlainText(resolved).includes(macro.value));
});
