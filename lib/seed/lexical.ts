import { randomBytes } from 'node:crypto';
import type { Newsletter } from '@/payload-types';
import { autoLinkSegments } from '@/lib/autolink';
import type { MacroDefinition, MacroMap } from '@/lib/macros';
import type { SeedText } from './types';

interface ThreadSection {
  heading?: SeedText;
  paragraphs?: SeedText[];
  bullets?: SeedText[];
}

type LexicalNode = Newsletter['content']['root']['children'][number];
type LexicalTextNode = Extract<LexicalNode, { type: 'text' }>;
type LexicalParagraphNode = Extract<LexicalNode, { type: 'paragraph' }>;
type LexicalHeadingNode = Extract<LexicalNode, { type: 'heading' }>;
type LexicalListNode = Extract<LexicalNode, { type: 'list' }>;
type LexicalListItemNode = Extract<LexicalNode, { type: 'listitem' }>;

function lexicalText(text: string): LexicalTextNode {
  return { type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 };
}

/** Build a Macro inline block. The seed copy never stores a token string. */
function macroInlineNode(macro: MacroDefinition): LexicalNode | null {
  if (macro.id === undefined || macro.id === null) return null;
  const blockId = randomBytes(12).toString('hex');

  return {
    type: 'inlineBlock',
    version: 1,
    fields: { blockType: 'macro', macro: String(macro.id), id: blockId },
  } as LexicalNode;
}

function autoLinkNodes(text: string): LexicalNode[] {
  const segments = autoLinkSegments(text);
  if (!segments.length) return [];

  return segments.map((segment): LexicalNode => {
    if (!segment.href) return lexicalText(segment.value);

    return {
      type: 'link',
      fields: { linkType: 'custom', newTab: false, url: segment.href },
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: [lexicalText(segment.value)],
      id: randomBytes(12).toString('hex'),
    } as LexicalNode;
  });
}

/**
 * Seed copy can be a string or explicit parts. A macro part becomes a real
 * Lexical inline block; contact details already written as text are auto-linked.
 */
function lexicalInline(value: SeedText, macros?: MacroMap): LexicalNode[] {
  const parts = typeof value === 'string' ? [value] : value;
  const nodes = parts.flatMap((part): LexicalNode[] => {
    if (typeof part === 'string') return autoLinkNodes(part);

    const macro = macros?.[part.macro];
    if (!macro) throw new Error(`Seed macro "${part.macro}" is missing.`);
    const block = macroInlineNode(macro);
    return block ? [block] : [];
  });

  return nodes.length ? nodes : [lexicalText('')];
}

function lexicalParagraph(...children: LexicalNode[]): LexicalParagraphNode {
  return { type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textStyle: '', textFormat: 0, children };
}

function lexicalParagraphFromText(text: SeedText, macros?: MacroMap): LexicalParagraphNode {
  return lexicalParagraph(...lexicalInline(text, macros));
}

function lexicalHeading(tag: 'h2' | 'h3' | 'h4', text: SeedText, macros?: MacroMap): LexicalHeadingNode {
  return { type: 'heading', tag, format: '', indent: 0, version: 1, direction: 'ltr', children: lexicalInline(text, macros) };
}

function lexicalBulletList(items: SeedText[], macros?: MacroMap): LexicalListNode {
  return {
    type: 'list',
    listType: 'bullet',
    tag: 'ul',
    format: '',
    indent: 0,
    version: 1,
    start: 1,
    direction: 'ltr',
    children: items.map((text, i): LexicalListItemNode => ({
      type: 'listitem',
      value: i + 1,
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: lexicalInline(text, macros),
    })),
  };
}

export function textToLexical(text: SeedText, macros?: MacroMap): any {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: [lexicalParagraphFromText(text, macros)],
    },
  };
}

export function sectionsToLexical(sections: ThreadSection[], macros?: MacroMap): any {
  const children: LexicalNode[] = sections.flatMap((section) => {
    const nodes: LexicalNode[] = [];
    if (section.heading) nodes.push(lexicalHeading('h2', section.heading, macros));
    for (const para of section.paragraphs ?? []) nodes.push(lexicalParagraphFromText(para, macros));
    if (section.bullets?.length) nodes.push(lexicalBulletList(section.bullets, macros));
    return nodes;
  });
  // Always have at least one paragraph so Lexical doesn't reject an empty root
  if (!children.length) children.push(lexicalParagraphFromText(''));
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children,
    },
  };
}
