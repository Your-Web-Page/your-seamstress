const BLOCK_TYPES = new Set(['root', 'paragraph', 'heading', 'quote', 'list', 'listitem', 'block']);

/** Returns the Lexical document only; legacy plain strings are not rich text. */
export function lexicalValue(value: unknown): unknown | null {
  return value && typeof value === 'object' && 'root' in (value as Record<string, unknown>)
    ? value
    : null;
}

/**
 * Fields that became rich text after the site had already been seeded still
 * hold plain strings. Normalize them on read so the admin editor and the
 * renderer always receive a Lexical document.
 */
export function coerceRichTextFields<T>(value: T, fields: ReadonlySet<string>): T {
  if (Array.isArray(value)) {
    return value.map((item) => coerceRichTextFields(item, fields)) as T;
  }
  if (!value || typeof value !== 'object') return value;
  if (lexicalValue(value)) return value;

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, child]) => [
      key,
      fields.has(key) && typeof child === 'string'
        ? coerceLexical(child)
        : coerceRichTextFields(child, fields),
    ]),
  ) as T;
}

export function coerceLexical(value: unknown): unknown {
  if (lexicalValue(value)) return value;
  if (typeof value !== 'string') return value;

  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: [
        {
          type: 'paragraph',
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          textStyle: '',
          textFormat: 0,
          children: [
            { type: 'text', text: value, format: 0, style: '', mode: 'normal', detail: 0, version: 1 },
          ],
        },
      ],
    },
  };
}

/**
 * Rich text is stored as Lexical and read in places that need plain text:
 * meta descriptions, JSON-LD, search and the older string-only props.
 * Legacy documents that still hold a plain string pass straight through.
 */
/** True when a rich-text value already contains an inline link node. */
export function hasLexicalLink(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(hasLexicalLink);

  const wrapper = value as { root?: unknown };
  if (wrapper.root && typeof wrapper.root === 'object') {
    return hasLexicalLink(wrapper.root);
  }

  const node = value as { children?: unknown[]; type?: unknown };
  if (node.type === 'link' || node.type === 'autolink') return true;
  return Array.isArray(node.children) && node.children.some(hasLexicalLink);
}

export function lexicalToPlainText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return '';

  const root = (value as { root?: unknown }).root;
  if (!root) return '';

  const walk = (node: unknown): string => {
    if (!node || typeof node !== 'object') return '';
    const n = node as { type?: string; text?: string; children?: unknown[] };
    if (typeof n.text === 'string') return n.text;
    if (!Array.isArray(n.children)) return '';

    const parts = n.children.map(walk);
    return BLOCK_TYPES.has(String(n.type)) ? parts.join('\n') : parts.join('');
  };

  return walk(root).replace(/\n{2,}/g, '\n').trim();
}
