import assert from 'node:assert/strict';
import test from 'node:test';
import { macrosFromDocs } from '@your-web-page/yourweb-core/lib/cms/macros';
import { resolveLink } from '@your-web-page/yourweb-core/lib/routing/links';
import { macroHref, resolveMacrosInValue, type MacroMap } from '@your-web-page/yourweb-core/lib/macros/macros';
import { textToLexical } from '@your-web-page/yourweb-core/payload/seed/lib/lexical';

const macros: MacroMap = {
  phone: {
    id: 'macro-phone',
    key: 'phone',
    value: '902-315-3691',
    url: 'tel:+19023153691',
  },
  email: {
    id: 'macro-email',
    key: 'email',
    value: 'info@yourseamstress.ca',
    url: 'mailto:info@yourseamstress.ca',
  },
  address: {
    id: 'macro-address',
    key: 'address',
    value: '44 Beach Grove Road Unit 3, Charlottetown, PE C1E 1Y5',
    url: 'https://maps.example.com/shop',
  },
  hours: {
    id: 'macro-hours',
    key: 'hours',
    value: '9 AM to 8 PM daily, by appointment only',
  },
};

function textNode(text: string) {
  return { type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 };
}

function paragraph(...children: unknown[]) {
  return {
    type: 'paragraph',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    textStyle: '',
    textFormat: 0,
    children,
  };
}

function inlineMacroBlock(blockType: string, macro: unknown) {
  return {
    type: 'inlineBlock',
    fields: { blockType, macro },
    format: 0,
    version: 1,
  };
}

test('macro inline blocks resolve by record instead of a typed key', () => {
  const document = {
    root: {
      type: 'root',
      children: [
        paragraph(
          textNode('Call '),
          inlineMacroBlock('macro', 'macro-phone'),
          textNode(' or visit '),
          inlineMacroBlock('macro', { id: 'macro-hours', key: 'hours' }),
          textNode('.'),
        ),
      ],
    },
  };

  const resolved = resolveMacrosInValue(document, macros) as typeof document;
  const children = resolved.root.children[0].children as any[];

  assert.equal(children[1].type, 'link');
  assert.equal(children[1].fields.url, 'tel:+19023153691');
  assert.equal(children[1].children[0].text, '902-315-3691');
  assert.equal(children[3].type, 'text');
  assert.equal(children[3].text, '9 AM to 8 PM daily, by appointment only');
});

test('plain macros resolve without adding a link', () => {
  const document = {
    root: {
      type: 'root',
      children: [paragraph(textNode('Open '), inlineMacroBlock('macro', 'macro-hours'), textNode('.'))],
    },
  };
  const resolved = resolveMacrosInValue(document, macros) as typeof document;
  const children = resolved.root.children[0].children as any[];

  assert.equal(children.length, 3);
  assert.equal(children[1].type, 'text');
  assert.equal(children[1].text, '9 AM to 8 PM daily, by appointment only');
});

test('a macro inside an existing link does not create a nested link', () => {
  const link = {
    type: 'link',
    fields: { linkType: 'custom', url: 'https://example.com', newTab: false },
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [inlineMacroBlock('macro', 'macro-phone')],
  };
  const document = { root: { type: 'root', children: [paragraph(link)] } };
  const resolved = resolveMacrosInValue(document, macros) as typeof document;
  const resolvedLink = resolved.root.children[0].children[0] as any;

  assert.equal(resolvedLink.type, 'link');
  assert.equal(resolvedLink.children.length, 1);
  assert.equal(resolvedLink.children[0].type, 'text');
  assert.equal(resolvedLink.children[0].text, '902-315-3691');
});

test('tel and mailto links follow the current value', () => {
  assert.equal(
    macroHref({ value: '902-555-0100', url: 'tel:+19023153691' }),
    'tel:+19025550100',
  );
  assert.equal(
    macroHref({ value: 'new@example.com', url: 'mailto:old@example.com' }),
    'mailto:new@example.com',
  );
  assert.equal(macroHref({ value: '9 AM to 8 PM', url: 'tel:' }), null);
  assert.equal(macroHref({ value: 'Map', url: '' }), null);
  assert.equal(
    macroHref({
      key: 'address',
      value: '44 Beach Grove Road Unit 3, Charlottetown, PE C1E 1Y5',
      url: 'https://www.google.com/maps/dir/?api=1&destination=46.25,-63.15',
    }),
    'https://www.google.com/maps/search/?api=1&query=44%20Beach%20Grove%20Road%20Unit%203%2C%20Charlottetown%2C%20PE%20C1E%201Y5',
  );
});

test('a Macro block in a Lexical URL supplies the link href', () => {
  const url = resolveMacrosInValue(
    { root: { children: [paragraph(inlineMacroBlock('macro', 'macro-phone'))] } },
    macros,
  );

  assert.deepEqual(resolveLink({ type: 'external', url, label: textToLexical('Call the shop') }), {
    href: 'tel:+19023153691',
    label: 'Call the shop',
    newTab: false,
  });
});

test('a macro link to a page or entry resolves to the full site URL', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca/';
  try {
    const resolved = macrosFromDocs(
      [
        {
          id: 'macro-contact-page',
          key: 'contact-page',
          value: 'contact page',
          link: {
            type: 'internal',
            internal: { relationTo: 'pages', value: { slug: 'contact', title: 'Contact' } },
          },
        },
        {
          id: 'macro-thread',
          key: 'thread',
          value: 'this thread',
          link: {
            type: 'internal',
            internal: { relationTo: 'posts', value: { slug: 'hem-guide' } },
          },
        },
        {
          id: 'macro-custom',
          key: 'custom',
          value: 'the shop',
          link: { type: 'external', url: '/shop' },
        },
      ],
      {
        projects: { label: 'Projects', singularLabel: 'Piece', pluralLabel: 'Pieces', slug: 'projects' },
        posts: { label: 'Posts', singularLabel: 'Post', pluralLabel: 'Posts', slug: 'posts' },
        services: { label: 'Services', singularLabel: 'Service', pluralLabel: 'Services', slug: 'services' },
        testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
        faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
      },
    );

    assert.equal(resolved['contact-page'].url, 'https://yourseamstress.ca/contact');
    assert.equal(resolved.thread.url, 'https://yourseamstress.ca/posts/hem-guide');
    assert.equal(resolved.custom.url, 'https://yourseamstress.ca/shop');
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('custom macro URLs keep their own scheme and origin', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca';
  try {
    assert.equal(
      macroHref({ key: 'instagram', value: 'Instagram', url: 'https://instagram.com/shop' }),
      'https://instagram.com/shop',
    );
    assert.equal(
      macroHref({ key: 'phone', value: '902-555-0100', url: 'tel:+19025550100' }),
      'tel:+19025550100',
    );
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('a macro pointing at a section page uses the configured route', () => {
  const previous = process.env.NEXT_PUBLIC_SERVER_URL;
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://yourseamstress.ca';
  try {
    const resolved = macrosFromDocs(
      [
        {
          id: 'macro-projects',
          key: 'projects',
          value: 'the portfolio',
          link: {
            type: 'internal',
            internal: { relationTo: 'pages', value: { slug: 'projects' } },
          },
        },
      ],
      {
        projects: { label: 'Projects', singularLabel: 'Piece', pluralLabel: 'Pieces', slug: 'projects' },
        posts: { label: 'Posts', singularLabel: 'Post', pluralLabel: 'Posts', slug: 'posts' },
        services: { label: 'Services', singularLabel: 'Service', pluralLabel: 'Services', slug: 'services' },
        testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
        faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
      },
    );

    assert.equal(resolved.projects.url, 'https://yourseamstress.ca/projects');
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SERVER_URL;
    else process.env.NEXT_PUBLIC_SERVER_URL = previous;
  }
});

test('a link macro uses the current value even when the stored URL is old', () => {
  const document = {
    root: {
      type: 'root',
      children: [paragraph(textNode('Call '), inlineMacroBlock('macro', 'macro-phone'), textNode('.'))],
    },
  };
  const resolved = resolveMacrosInValue(document, {
    ...macros,
    phone: { ...macros.phone, value: '902-555-0100' },
  }) as typeof document;
  const phoneLink = resolved.root.children[0].children[1] as any;

  assert.equal(phoneLink.type, 'link');
  assert.equal(phoneLink.fields.url, 'tel:+19025550100');
  assert.equal(phoneLink.children[0].text, '902-555-0100');
});

test('the seeder deletes macros without the admin usage check', async () => {
  const { Macros } = await import('@your-web-page/yourweb-core/payload/collections/Macros');
  const hook = Macros.hooks?.beforeDelete?.[0];
  assert.equal(typeof hook, 'function');

  let lookedUp = false;
  const req = {
    context: { skipMacroUsageCheck: true },
    payload: {
      findByID: async () => {
        lookedUp = true;
        return {};
      },
    },
  };

  await hook!({ id: 1, req } as never);
  assert.equal(lookedUp, false, 'the wipe should not scan for macro usages');
});
