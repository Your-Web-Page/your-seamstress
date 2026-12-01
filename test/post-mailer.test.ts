import assert from 'node:assert/strict';
import test from 'node:test';
import { PostMailer } from '@your-web-page/yourweb-core/lib/posts/PostMailer';
import { textToLexical } from '@your-web-page/yourweb-core/payload/seed/lib/lexical';

function posts() {
  return {
    id: 'post-1',
    slug: 'spring-notes',
    title: 'Spring notes',
    excerpt: textToLexical('A short spring note.'),
    content: textToLexical('The full spring note.'),
    publishDate: 'Nov 22, 2026',
    isoDate: '2026-11-22',
    readTime: 3,
    image: null,
    meta: {},
  } as any;
}

function fakePayload({
  macroDocs = [
    { id: 'macro-email', key: 'email', value: 'reply@example.ca', title: 'Email' },
    { id: 'macro-phone', key: 'phone', value: '902-555-0100', title: 'Phone' },
  ],
  settings = {
    meta: {},
    contentRoutes: {
      projects: { label: 'Projects', slug: 'projects' },
      posts: { label: 'Threads', singularLabel: 'Thread', pluralLabel: 'Threads', slug: 'threads' },
      services: { label: 'Services', slug: 'services' },
      testimonials: { label: 'Testimonials', singularLabel: 'Testimonial', pluralLabel: 'Testimonials', slug: 'testimonials' },
      faqs: { label: 'FAQs', singularLabel: 'FAQ', pluralLabel: 'FAQs', slug: 'faq' },
    },
  },
  social = {
    email: {
      template: '<p>{{title}}</p>{{content}}<p>{{post-display-name}} / {{post-singular}} / {{post-plural}} / {{post-slug}}</p><p>{{macros-phone}}</p><a href="{{unsubscribeUrl}}">Unsubscribe</a>',
    },
  },
  subscriberPages,
  subscribers,
}: {
  macroDocs?: any[];
  settings?: any;
  social?: any;
  subscriberPages?: any[];
  subscribers: Record<string, any>;
}) {
  const sent: any[] = [];
  const errors: any[] = [];
  let pageIndex = 0;

  const payload: any = {
    logger: {
      error: (value: any) => errors.push(value),
    },
    find: async ({ collection }: { collection: string }) => {
      if (collection === 'macros') return { docs: macroDocs };
      if (collection === 'subscribers') {
        return subscriberPages?.[pageIndex++] ?? { docs: [], hasNextPage: false };
      }
      return { docs: [] };
    },
    findByID: async ({ collection, id }: { collection: string; id: string }) => {
      if (collection === 'subscribers') return subscribers[String(id)];
      return null;
    },
    findGlobal: async ({ slug }: { slug: string }) => {
      if (slug === 'settings') return settings;
      if (slug === 'social-integration') return social;
      return {};
    },
    sendEmail: async (message: any) => {
      if (message.to === 'fail@example.ca') throw new Error('SMTP rejected');
      sent.push(message);
    },
  };

  return { errors, payload, sent };
}

test('posts mailer pages subscribers and builds unsubscribe headers', async () => {
  const { payload, sent } = fakePayload({
    subscriberPages: [
      {
        docs: [{ id: '1' }, { id: '2' }],
        hasNextPage: true,
      },
      {
        docs: [{ id: '3' }],
        hasNextPage: false,
      },
    ],
    subscribers: {
      '1': { id: '1', email: 'one@example.ca', status: 'subscribed', unsubscribeToken: 'a'.repeat(64) },
      '2': { id: '2', email: 'fail@example.ca', status: 'subscribed', unsubscribeToken: 'b'.repeat(64) },
      '3': { id: '3', email: 'three@example.ca', status: 'subscribed', unsubscribeToken: 'c'.repeat(64) },
    },
  });

  const result = await new PostMailer(payload, 'https://yourseamstress.ca').send(posts());

  assert.deepEqual(result, { failed: 1, sent: 2 });
  assert.equal(sent.length, 2);
  assert.equal(sent[0].to, 'one@example.ca');
  assert.equal(sent[0].subject, 'Spring notes');
  assert.equal(sent[0].replyTo, 'reply@example.ca');
  assert.match(sent[0].html, /Spring notes/);
  assert.match(sent[0].html, /The full spring note/);
  assert.match(sent[0].html, /Threads \/ Thread \/ Threads \/ threads/);
  assert.match(sent[0].html, /902-555-0100/);
  assert.match(sent[0].html, /https:\/\/yourseamstress\.ca\/unsubscribe\?token=a{64}/);
  assert.equal(sent[0].headers['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
  assert.match(
    sent[0].headers['List-Unsubscribe'],
    /https:\/\/yourseamstress\.ca\/api\/core\/posts\/unsubscribe\?token=a{64}/,
  );
});

test('posts mailer uses the site subject, sender and enabled switch', async () => {
  const { payload, sent } = fakePayload({
    social: {
      email: {
        enabled: true,
        fromEmail: 'Hello@Example.ca',
        fromName: 'Your Seamstress',
        template: '<p>{{title}}</p>',
        title: 'New from the shop: {{title}}',
      },
    },
    subscriberPages: [
      { docs: [{ id: '1' }], hasNextPage: false },
    ],
    subscribers: {
      '1': { id: '1', email: 'one@example.ca', status: 'subscribed', unsubscribeToken: 'a'.repeat(64) },
    },
  });

  await new PostMailer(payload, 'https://yourseamstress.ca').send(posts());

  assert.equal(sent[0].subject, 'New from the shop: Spring notes');
  assert.equal(sent[0].from, 'Your Seamstress <hello@example.ca>');
});

test('posts mailer refuses to send when email is disabled', async () => {
  const { payload, sent } = fakePayload({
    social: { email: { enabled: false, template: '<p>{{title}}</p>' } },
    subscriberPages: [{ docs: [{ id: '1' }], hasNextPage: false }],
    subscribers: {
      '1': { id: '1', email: 'one@example.ca', status: 'subscribed', unsubscribeToken: 'a'.repeat(64) },
    },
  });

  await assert.rejects(
    () => new PostMailer(payload, 'https://yourseamstress.ca').send(posts()),
    /Email publishing is disabled/,
  );
  assert.equal(sent.length, 0);
});

test('posts mailer skips subscribers who changed to unsubscribed mid-send', async () => {
  const { payload, sent } = fakePayload({
    subscriberPages: [
      {
        docs: [{ id: '1' }],
        hasNextPage: false,
      },
    ],
    subscribers: {
      '1': { id: '1', email: 'gone@example.ca', status: 'unsubscribed', unsubscribeToken: 'd'.repeat(64) },
    },
  });

  const result = await new PostMailer(payload, 'https://yourseamstress.ca').send(posts());
  assert.deepEqual(result, { failed: 0, sent: 0 });
  assert.equal(sent.length, 0);
});

test('posts mailer logs delivery failures without stopping the batch', async () => {
  const { errors, payload } = fakePayload({
    subscriberPages: [
      {
        docs: [{ id: '1' }, { id: '2' }],
        hasNextPage: false,
      },
    ],
    subscribers: {
      '1': { id: '1', email: 'fail@example.ca', status: 'subscribed', unsubscribeToken: 'e'.repeat(64) },
      '2': { id: '2', email: 'two@example.ca', status: 'subscribed', unsubscribeToken: 'f'.repeat(64) },
    },
  });

  const result = await new PostMailer(payload, 'https://yourseamstress.ca').send(posts());
  assert.deepEqual(result, { failed: 1, sent: 1 });
  assert.equal(errors.length, 1);
  assert.match(errors[0].msg, /Post email delivery failed/);
});

test('posts mailer returns an empty delivery when there are no subscribers', async () => {
  const { payload } = fakePayload({
    subscriberPages: [{ docs: [], hasNextPage: false }],
    subscribers: {},
  });

  const result = await new PostMailer(payload, 'https://yourseamstress.ca').send(posts());
  assert.deepEqual(result, { failed: 0, sent: 0 });
});
