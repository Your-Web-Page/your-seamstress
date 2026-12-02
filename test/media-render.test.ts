import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LexicalContent } from '@/components/content/LexicalContent';
import { MediaFigure } from '@/components/content/MediaFigure';
import { RichTextMediaBlock } from '@/components/content/RichTextMediaBlock';

const video = {
  url: '/api/media/file/clip.mp4?prefix=media',
  alt: 'A clip',
  mimeType: 'video/mp4',
  updatedAt: '2026-12-02T21:00:00.000Z',
};

function render(component: Parameters<typeof renderToStaticMarkup>[0]) {
  return renderToStaticMarkup(component);
}

test('a video renders a labelled native player with a cache-busted source', () => {
  const html = render(createElement(MediaFigure, { image: video, alt: 'A clip' }));

  assert.match(html, /<video[^>]*aria-label="A clip"/);
  assert.match(html, /<video[^>]*controls=""/);
  assert.match(html, /clip\.mp4\?prefix=media&amp;v=/);
  assert.doesNotMatch(html, /<img/);
});

test('a card preview cannot take focus or clicks and stays silent', () => {
  const html = render(createElement(MediaFigure, { image: video, alt: 'A clip', preview: true }));

  assert.match(html, /<video[^>]*aria-hidden="true"/);
  assert.doesNotMatch(html, /controls=""/);
  assert.match(html, /tabindex="-1"/);
  assert.match(html, /pointer-events-none/);
  assert.match(html, /muted=""/);
  assert.match(html, /loop=""/);
});

test('a video without CMS dimensions uses a 16:9 frame rather than a 21:9 banner', () => {
  const html = render(createElement(MediaFigure, { image: video, alt: 'A clip', aspect: 'full' }));

  assert.match(html, /aspect-\[16\/9\]/);
  assert.doesNotMatch(html, /aspect-\[21\/9\]/);
  assert.match(html, /object-contain/);
});

test('rich-text embeds use one figure and keep the caption inside it', () => {
  const html = render(
    createElement(RichTextMediaBlock, { image: video, caption: 'Embedded clip', size: 'wide' }),
  );

  assert.equal((html.match(/<figure/g) ?? []).length, 1);
  assert.equal((html.match(/<\/figure>/g) ?? []).length, 1);
  assert.match(html, /<video[^>]*aria-label="A clip"[^>]*controls=""/);
  assert.match(html, /<figcaption[^>]*>Embedded clip<\/figcaption><\/figure>$/);
});

test('rich-text embeds without a caption still have a labelled player', () => {
  const html = render(createElement(RichTextMediaBlock, { image: video }));

  assert.match(html, /aria-label="A clip"/);
  assert.doesNotMatch(html, /<figcaption/);
});

const lexicalVideo = {
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [
      {
        type: 'upload',
        version: 2,
        format: '',
        relationTo: 'media',
        value: video,
        fields: { caption: 'Embedded clip' },
      },
      {
        type: 'block',
        version: 2,
        format: '',
        fields: {
          blockType: 'mediaBlock',
          image: video,
          caption: 'Block clip',
          size: 'medium',
        },
      },
    ],
  },
};

test('rich text sends both upload and media-block video to the shared figure', () => {
  const html = render(createElement(LexicalContent, { data: lexicalVideo }));

  assert.equal((html.match(/<video/g) ?? []).length, 2);
  assert.equal((html.match(/<figure/g) ?? []).length, 2);
  assert.match(html, /Embedded clip/);
  assert.match(html, /Block clip/);
  assert.match(html, /max-w-\[520px\]/);
  assert.doesNotMatch(html, /download/i);
});
