import { lexicalToPlainText, lexicalValue } from './text';

type LexicalNode = Record<string, any>;

const textNode = (text: string): LexicalNode => ({
  type: 'text',
  text,
  format: 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
});

const paragraphNode = (text: string): LexicalNode => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textStyle: '',
  textFormat: 0,
  children: [textNode(text)],
});

function rootChildren(value: unknown): LexicalNode[] {
  const doc = lexicalValue(value) as { root?: { children?: unknown } } | null;
  return Array.isArray(doc?.root?.children) ? (doc.root.children as LexicalNode[]) : [];
}

/** Body blocks keep their links and macro inline blocks intact. */
function childrenNode(value: unknown): LexicalNode[] {
  if (typeof value === 'string') {
    return value.trim() ? [paragraphNode(value)] : [];
  }
  return rootChildren(value);
}

/** Inline copy for a heading or list item, taken from the first paragraph. */
function inlineChildren(value: unknown): LexicalNode[] {
  const paragraph = rootChildren(value).find((node) => node?.type === 'paragraph');
  const inline = Array.isArray(paragraph?.children) ? (paragraph.children as LexicalNode[]) : [];
  if (inline.length) return inline;

  const text = lexicalToPlainText(value).trim();
  return text ? [textNode(text)] : [];
}

function headingNode(value: unknown, fallback = ''): LexicalNode | null {
  const text = lexicalToPlainText(value).trim() || fallback.trim();
  if (!text) return null;
  return {
    type: 'heading',
    tag: 'h2',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [textNode(text)],
  };
}

function listNode(rows: unknown): LexicalNode | null {
  if (!Array.isArray(rows)) return null;
  const items = rows
    .map((row) => inlineChildren((row as { text?: unknown } | null)?.text))
    .filter((children) => children.length);
  if (!items.length) return null;

  return {
    type: 'list',
    listType: 'bullet',
    tag: 'ul',
    format: '',
    indent: 0,
    version: 1,
    start: 1,
    direction: 'ltr',
    children: items.map((children, index) => ({
      type: 'listitem',
      value: index + 1,
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children,
    })),
  };
}

function contentDocument(children: LexicalNode[]): any {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: children.length ? children : [paragraphNode('')],
    },
  };
}

/**
 * Accessibility used to be its own page block. It is now a normal Content
 * block, so pages saved before that change are converted on read. Saving the
 * page in the admin writes the Content block back and completes the move.
 */
export function accessibilityBlockToContent(block: any): any {
  const content: LexicalNode[] = [];

  const commitmentHeading = headingNode(
    block?.commitmentHeading,
    lexicalToPlainText(block?.commitmentLabel),
  );
  if (commitmentHeading) content.push(commitmentHeading);
  content.push(...childrenNode(block?.commitment));

  const featuresHeading = headingNode(
    block?.featuresHeading,
    lexicalToPlainText(block?.featuresLabel),
  );
  if (featuresHeading) content.push(featuresHeading);
  const features = listNode(block?.features);
  if (features) content.push(features);

  const limitationsHeading = headingNode(
    block?.limitationsHeading,
    lexicalToPlainText(block?.limitationsLabel),
  );
  if (limitationsHeading) content.push(limitationsHeading);
  const limitations = listNode(block?.limitations);
  if (limitations) content.push(limitations);

  const feedbackHeading = headingNode(
    block?.feedbackHeading,
    lexicalToPlainText(block?.feedbackLabel),
  );
  if (feedbackHeading) content.push(feedbackHeading);
  content.push(...childrenNode(block?.feedback));

  const reviewedHeading = headingNode(block?.reviewedLabel, 'Last reviewed');
  if (reviewedHeading) content.push(reviewedHeading);
  if (block?.reviewedDate) content.push(paragraphNode(String(block.reviewedDate)));
  content.push(...childrenNode(block?.reviewedNote));

  return {
    blockType: 'content',
    id: block?.id,
    blockName: block?.blockName,
    columns: 'one',
    content: contentDocument(content),
  };
}
