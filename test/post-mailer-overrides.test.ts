import assert from 'node:assert/strict';
import test from 'node:test';
import { PostMailer } from '@your-web-page/yourweb-core/lib/posts/PostMailer';
import { textToLexical } from '@your-web-page/yourweb-core/payload/seed/lib/lexical';

test('a send can override the subject, sender and HTML', async () => {
  const sent: any[] = [];
  const payload: any = {
    logger: { error() {} },
    find: async ({ collection }: { collection: string }) =>
      collection === 'macros'
        ? { docs: [{ key: 'email', value: 'reply@example.ca' }] }
        : collection === 'subscribers'
          ? {
              docs: [
                {
                  id: 'sub-1',
                  email: 'reader@example.ca',
                  status: 'subscribed',
                  unsubscribeToken: 'a'.repeat(64),
                },
              ],
              hasNextPage: false,
            }
          : { docs: [] },
    findByID: async () => ({
      id: 'sub-1',
      email: 'reader@example.ca',
      status: 'subscribed',
      unsubscribeToken: 'a'.repeat(64),
    }),
    findGlobal: async ({ slug }: { slug: string }) => {
      if (slug === 'settings') {
        return {
          contentRoutes: {
            projects: { label: 'Projects', slug: 'projects' },
            posts: { label: 'Threads', slug: 'threads' },
            services: { label: 'Services', slug: 'services' },
            testimonials: { label: 'Testimonials', slug: 'testimonials' },
            faqs: { label: 'FAQs', slug: 'faqs' },
          },
        };
      }
      if (slug === 'social-integration') {
        return { email: { enabled: true, template: '<p>Legacy</p>' } };
      }
      return {};
    },
    sendEmail: async (message: unknown) => {
      sent.push(message);
    },
  };

  const result = await new PostMailer(payload, 'https://example.com').send(
    {
      content: textToLexical('Body'),
      excerpt: textToLexical('Excerpt'),
      id: 'post-1',
      meta: {},
      publishDate: 'Nov 22, 2026',
      slug: 'spring',
      title: 'Spring notes',
    } as any,
    {
      fromEmail: 'studio@example.ca',
      fromName: 'Studio',
      subject: 'A note about {{title}}',
      template: '<p>{{title}}</p>{{content}}',
    },
  );

  assert.deepEqual(result, { failed: 0, sent: 1 });
  assert.equal(sent[0].subject, 'A note about Spring notes');
  assert.equal(sent[0].from, 'Studio <studio@example.ca>');
  assert.match(sent[0].html, /Spring notes/);
});

test('a partial send override keeps the stored entry email fields', async () => {
  const sent: any[] = [];
  const payload: any = {
    logger: { error() {} },
    find: async ({ collection }: { collection: string }) =>
      collection === 'macros'
        ? { docs: [] }
        : collection === 'subscribers'
          ? {
              docs: [
                {
                  id: 'sub-1',
                  email: 'reader@example.ca',
                  status: 'subscribed',
                  unsubscribeToken: 'a'.repeat(64),
                },
              ],
              hasNextPage: false,
            }
          : { docs: [] },
    findByID: async () => ({
      id: 'sub-1',
      email: 'reader@example.ca',
      status: 'subscribed',
      unsubscribeToken: 'a'.repeat(64),
    }),
    findGlobal: async ({ slug }: { slug: string }) =>
      slug === 'settings'
        ? {
            contentRoutes: {
              projects: { label: 'Projects', slug: 'projects' },
              posts: { label: 'Threads', slug: 'threads' },
              services: { label: 'Services', slug: 'services' },
              testimonials: { label: 'Testimonials', slug: 'testimonials' },
              faqs: { label: 'FAQs', slug: 'faqs' },
            },
          }
        : slug === 'social-integration'
          ? { email: { enabled: true, template: '<p>Legacy</p>' } }
          : {},
    sendEmail: async (message: unknown) => sent.push(message),
  };

  await new PostMailer(payload, 'https://example.com').send(
    {
      content: textToLexical('Body'),
      excerpt: textToLexical('Excerpt'),
      id: 'post-1',
      meta: {},
      publishDate: 'Nov 22, 2026',
      publishingOverrides: {
        email: {
          fromName: 'Stored Studio',
          subject: 'Stored {{title}}',
          template: '<p>Stored {{title}}</p>',
        },
      },
      slug: 'spring',
      title: 'Spring notes',
    } as any,
    { fromEmail: 'new@example.ca' },
  );

  assert.equal(sent[0].subject, 'Stored Spring notes');
  assert.equal(sent[0].from, 'Stored Studio <new@example.ca>');
  assert.match(sent[0].html, /Stored Spring notes/);
});
