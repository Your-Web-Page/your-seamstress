import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EMAIL_FONT_STYLE,
  EMAIL_ALEX_BRUSH_STACK,
  emailWordmarkHtml,
} from './email/brand';
import {
  EMAIL_THEME,
  emailButton,
  emailDocument,
  emailFooter,
  emailHeader,
  emailLabel,
  emailSocialLinks,
} from './email/layout';
import { cleanEmailHtml, cleanEmailText } from './email/text';
import { escapeHtml, safeUrl } from './newsletter/html';
import { resolveEntryImage, resolveThreadImage } from './thread-image';
import {
  categoryTitle,
  toProject,
  toService,
  toThread,
} from './cms/mappers';
import {
  coerceLexical,
  coerceRichTextFields,
  hasLexicalLink,
  lexicalToPlainText,
  lexicalValue,
} from './lexical/text';
import { textToLexical } from './seed/lexical';

test('email text normalises long dashes and punctuation', () => {
  assert.equal(cleanEmailText('A — B – C'), 'A, B to C');
  assert.equal(cleanEmailText('A - B'), 'A, B');
  assert.equal(cleanEmailText('Hello , world'), 'Hello, world');
  assert.equal(cleanEmailText('Hello  there'), 'Hello there');
  assert.equal(cleanEmailText('One, , two'), 'One, two');
  assert.equal(cleanEmailText('  Trim me  '), 'Trim me');
});

test('email HTML keeps markup while normalising copy', () => {
  assert.equal(cleanEmailHtml('<p>A — B</p>'), '<p>A, B</p>');
  assert.equal(cleanEmailHtml('<p>A – B</p>'), '<p>A to B</p>');
  assert.equal(cleanEmailHtml('<p>Hello , world</p>'), '<p>Hello, world</p>');
});

test('email document includes required metadata and optional preheader', () => {
  const html = emailDocument({
    title: 'A test email',
    preheader: 'Hidden preview',
    content: '<tr><td>Body</td></tr>',
  });

  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>A test email<\/title>/);
  assert.match(html, /Hidden preview/);
  assert.match(html, /<tr><td>Body<\/td><\/tr>/);
  assert.match(html, new RegExp(EMAIL_THEME.card));
  assert.equal(emailDocument({ title: 'No preview', content: 'Body' }).includes('Hidden preview'), false);
});

test('email header and footer render the branded structure', () => {
  const header = emailHeader({
    brand: 'Your Seamstress',
    href: 'https://yourseamstress.ca',
    tagline: 'Tailoring & Embroidery',
  });
  assert.match(header, /Your Seamstress/);
  assert.match(header, /https:\/\/yourseamstress\.ca/);
  assert.match(header, /Tailoring &amp; Embroidery|Tailoring & Embroidery/);
  assert.match(header, /email-header/);

  const footer = emailFooter({
    brand: 'Your Seamstress',
    location: 'Charlottetown',
    socialHtml: '<a href="/facebook">Facebook</a>',
    unsubscribeUrl: 'https://example.com/unsubscribe',
    note: 'You subscribed.',
  });
  assert.match(footer, /email-footer/);
  assert.match(footer, /Charlottetown/);
  assert.match(footer, /Facebook/);
  assert.match(footer, /https:\/\/example\.com\/unsubscribe/);
  assert.match(footer, /You subscribed\./);

  const bare = emailFooter({ brand: 'Bare' });
  assert.doesNotMatch(bare, /Unsubscribe/);
  assert.doesNotMatch(bare, /You subscribed/);
});

test('email social links separate entries without a trailing separator', () => {
  const html = emailSocialLinks([
    { label: 'Facebook', href: 'https://facebook.com/x' },
    { label: 'Instagram', href: 'https://instagram.com/x' },
  ]);
  assert.equal((html.match(/&middot;/g) || []).length, 1);
  assert.match(html, /Facebook/);
  assert.match(html, /Instagram/);
  assert.equal(emailSocialLinks([]), '');
});

test('email label, button and wordmark contain their content and links', () => {
  assert.match(emailLabel('New enquiry'), /New enquiry/);
  assert.match(emailButton('https://example.com', 'Read more'), /Read more/);
  assert.match(emailButton('https://example.com', 'Read more'), /https:\/\/example\.com/);

  const wordmark = emailWordmarkHtml({
    brand: 'Custom Brand',
    href: 'https://example.com',
    tagline: 'Custom Tagline',
    ink: '#111111',
    muted: '#222222',
  });
  assert.match(wordmark, /Custom Brand/);
  assert.match(wordmark, /Custom Tagline/);
  assert.match(wordmark, /#111111/);
  assert.match(wordmark, /#222222/);
  assert.match(wordmark, /https:\/\/example\.com/);
  assert.match(EMAIL_FONT_STYLE, /Alex\+Brush/);
  assert.match(EMAIL_ALEX_BRUSH_STACK, /Alex Brush/);
});

test('email HTML escaping covers every sensitive character', () => {
  assert.equal(escapeHtml(`<>&"'`), '&lt;&gt;&amp;&quot;&#39;');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');
});

test('safe email URLs keep supported protocols and reject scripts', () => {
  const base = 'https://yourseamstress.ca';
  assert.equal(safeUrl('/threads/spring', base), 'https://yourseamstress.ca/threads/spring');
  assert.equal(safeUrl('mailto:info@example.com', base), 'mailto:info@example.com');
  assert.equal(safeUrl('tel:+19023153691', base), 'tel:+19023153691');
  assert.equal(safeUrl('javascript:alert(1)', base), base);
  assert.equal(safeUrl('', base), base);
});

test('entry images use image, SEO image, Settings image, then the default', () => {
  const settings = {
    meta: { image: { url: '/settings.jpg', alt: 'Settings', mimeType: 'image/jpeg' } },
  } as any;

  const fromEntry = resolveEntryImage({
    base: 'https://example.com',
    image: { url: '/entry.jpg', alt: 'Entry', mimeType: 'image/png', width: 800, height: 600 },
    metaImage: { url: '/seo.jpg', alt: 'SEO' },
    settings,
  });
  assert.deepEqual(fromEntry, {
    alt: 'Entry',
    filesize: null,
    height: 600,
    mimeType: 'image/png',
    url: 'https://example.com/entry.jpg',
    width: 800,
  });

  const fromSeo = resolveEntryImage({
    base: 'https://example.com',
    image: null,
    metaImage: { url: '/seo.jpg', alt: 'SEO' },
    settings,
  });
  assert.equal(fromSeo.url, 'https://example.com/seo.jpg');
  assert.equal(fromSeo.alt, 'SEO');

  const fromSettings = resolveEntryImage({
    base: 'https://example.com',
    image: null,
    metaImage: null,
    settings,
  });
  assert.equal(fromSettings.url, 'https://example.com/settings.jpg');

  const fallback = resolveEntryImage({
    base: 'https://example.com/',
    image: null,
    metaImage: null,
    settings: {} as any,
  });
  assert.deepEqual(fallback, {
    alt: null,
    filesize: null,
    height: 630,
    mimeType: 'image/jpeg',
    url: 'https://example.com/og-default.jpg',
    width: 1200,
  });
});

test('entry image selection can skip candidates that social channels reject', () => {
  const image = resolveEntryImage({
    base: 'https://example.com',
    image: { url: '/wide.png', alt: 'Wide', mimeType: 'image/png', width: 1600, height: 800 },
    metaImage: { url: '/square.jpg', alt: 'Square', mimeType: 'image/jpeg', width: 800, height: 800 },
    settings: {} as any,
    accept: (candidate) => candidate.mimeType === 'image/jpeg',
  });

  assert.equal(image.url, 'https://example.com/square.jpg');
  assert.equal(image.alt, 'Square');
});

test('Thread images follow the same fallback rules as entry images', () => {
  const image = resolveThreadImage({
    base: 'https://example.com',
    newsletter: { image: { url: '/thread.jpg', alt: 'Thread' } } as any,
    settings: {} as any,
  });

  assert.equal(image.url, 'https://example.com/thread.jpg');
  assert.equal(image.alt, 'Thread');
});

test('CMS media mapping keeps only known variants and valid metadata', () => {
  const thread = toThread({
    id: 1,
    slug: 'image-guide',
    title: 'Image guide',
    author: { name: '  Ada Writer  ' },
    image: {
      url: '/media/original.jpg',
      alt: 'A website preview',
      sizes: {
        square: { url: '/media/square.jpg', width: 500, height: 500 },
        large: { url: '/media/large.jpg', width: 1400, height: 933 },
        og: { url: '/media/og.jpg', width: 1200, height: 630 },
        unknown: { url: '/media/unknown.jpg' },
      },
    },
    excerpt: textToLexical('A short excerpt'),
    category: { title: 'Guide' },
    tags: [{ tag: 'News' }, { tag: '' }, { tag: 'Planning' }],
    publishDate: 'Nov 22, 2026',
    isoDate: '2026-11-22',
    readTime: '3',
    meta: {
      title: 'SEO title',
      description: 'SEO description',
      image: { url: '/media/seo.jpg', alt: 'SEO image' },
    },
  });

  assert.equal(thread.id, '1');
  assert.equal(thread.title, 'Image guide');
  assert.equal(thread.author?.name, 'Ada Writer');
  assert.equal(thread.excerpt, 'A short excerpt');
  assert.equal(thread.category, 'Guide');
  assert.deepEqual(thread.tags, ['News', 'Planning']);
  assert.equal(thread.readTime, 3);
  assert.equal(thread.image?.url, '/media/original.jpg');
  assert.deepEqual(Object.keys(thread.image?.sizes || {}), ['square', 'large', 'og']);
  assert.equal(thread.meta?.image?.url, '/media/seo.jpg');
});

test('CMS category mapping accepts legacy strings and relationships', () => {
  assert.equal(categoryTitle('Guide'), 'Guide');
  assert.equal(categoryTitle({ title: 'Checklist' }), 'Checklist');
  assert.equal(categoryTitle(null), '');
  assert.equal(categoryTitle({ title: 42 }), '');
});

test('service and project mappers turn Lexical fields into plain text', () => {
  const service = toService({
    id: 7,
    slug: 'tailoring',
    title: 'Tailoring',
    image: null,
    short: textToLexical('Short copy'),
    metaDescription: 'Meta copy',
    intro: textToLexical('Intro copy'),
    overview: [{ text: textToLexical('Overview row') }],
    included: [{ text: textToLexical('Included row') }],
    forWho: [{ text: textToLexical('For who row') }],
    steps: [{ title: textToLexical('Step one'), description: textToLexical('Step detail') }],
    content: null,
  });
  assert.equal(service.short, 'Short copy');
  assert.equal(service.intro, 'Intro copy');
  assert.deepEqual(service.overview, ['Overview row']);
  assert.deepEqual(service.included, ['Included row']);
  assert.deepEqual(service.forWho, ['For who row']);
  assert.deepEqual(service.steps, [{ title: 'Step one', description: 'Step detail' }]);

  const project = toProject({
    id: 8,
    slug: 'dress',
    title: 'Dress',
    type: 'Tailoring',
    tags: [{ tag: 'Bridal' }],
    image: null,
    role: textToLexical('Maker'),
    summary: textToLexical('Summary'),
    challenge: textToLexical('Challenge'),
    approach: textToLexical('Approach'),
    outcomes: [{ text: textToLexical('Outcome') }],
  });
  assert.equal(project.role, 'Maker');
  assert.equal(project.summary, 'Summary');
  assert.equal(project.challenge, 'Challenge');
  assert.equal(project.approach, 'Approach');
  assert.deepEqual(project.tags, ['Bridal']);
  assert.deepEqual(project.outcomes, ['Outcome']);
});

test('Lexical helpers coerce legacy strings and detect links', () => {
  const legacy = 'Legacy copy';
  assert.equal(lexicalValue(legacy), null);
  const coerced = coerceLexical(legacy) as any;
  assert.ok(coerced.root);
  assert.equal(lexicalToPlainText(coerced), 'Legacy copy');
  assert.equal(coerceLexical(coerced), coerced);

  const nested = coerceRichTextFields(
    { summary: 'Summary copy', child: { intro: 'Intro copy' }, list: [{ text: 'Row' }] },
    new Set(['summary', 'intro', 'text']),
  ) as any;
  assert.ok(nested.summary.root);
  assert.ok(nested.child.intro.root);
  assert.ok(nested.list[0].text.root);

  const linked = {
    root: {
      children: [
        { type: 'paragraph', children: [{ type: 'link', children: [] }] },
      ],
    },
  };
  assert.equal(hasLexicalLink(linked), true);
  assert.equal(hasLexicalLink(coerced), false);
});

test('Lexical plain text joins blocks and collapses blank lines', () => {
  const doc = {
    root: {
      type: 'root',
      children: [
        { type: 'paragraph', children: [{ type: 'text', text: 'First' }] },
        { type: 'paragraph', children: [{ type: 'text', text: 'Second' }] },
        { type: 'paragraph', children: [] },
      ],
    },
  };

  assert.equal(lexicalToPlainText(doc), 'First\nSecond');
  assert.equal(lexicalToPlainText('Plain string'), 'Plain string');
  assert.equal(lexicalToPlainText(null), '');
  assert.equal(lexicalToPlainText({}), '');
});
