import { randomBytes } from 'node:crypto';
import type { Newsletter } from '@/payload-types';
import { autoLinkSegments } from '@/lib/autolink';

interface ThreadSection {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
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

/** Seed emails and phone numbers as real Lexical links, not just plain text. */
function lexicalInline(text: string): LexicalNode[] {
  const segments = autoLinkSegments(text);
  if (!segments.length) return [lexicalText('')];

  return segments.map((segment) => {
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

function lexicalParagraph(...children: LexicalNode[]): LexicalParagraphNode {
  return { type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textStyle: '', textFormat: 0, children };
}

function lexicalParagraphFromText(text: string): LexicalParagraphNode {
  return lexicalParagraph(...lexicalInline(text));
}

function lexicalHeading(tag: 'h2' | 'h3' | 'h4', text: string): LexicalHeadingNode {
  return { type: 'heading', tag, format: '', indent: 0, version: 1, direction: 'ltr', children: [lexicalText(text)] };
}

function lexicalBulletList(items: string[]): LexicalListNode {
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
      children: lexicalInline(text),
    })),
  };
}

export function textToLexical(text: string): Newsletter['content'] {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: [lexicalParagraphFromText(text)],
    },
  };
}

export function sectionsToLexical(sections: ThreadSection[]): Newsletter['content'] {
  const children: LexicalNode[] = sections.flatMap((section) => {
    const nodes: LexicalNode[] = [];
    if (section.heading) nodes.push(lexicalHeading('h2', section.heading));
    for (const para of section.paragraphs ?? []) nodes.push(lexicalParagraphFromText(para));
    if (section.bullets?.length) nodes.push(lexicalBulletList(section.bullets));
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
