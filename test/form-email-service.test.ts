import assert from 'node:assert/strict';
import test from 'node:test';
import { FormEmailService } from '@your-web-page/yourweb-core/lib/email/FormEmailService';

function fakePayload(emails: any[]) {
  const payload: any = {
    findByID: async ({ collection }: { collection: string }) => {
      if (collection !== 'forms') throw new Error('not found');
      return { emails };
    },
    find: async ({ collection }: { collection: string }) => {
      if (collection === 'macros') {
        return {
          docs: [
            { id: '1', key: 'phone', value: '902-555-0100' },
            { id: '2', key: 'email', value: 'hello@example.ca' },
          ],
        };
      }
      return { docs: [] };
    },
  };
  return payload;
}

function params(payload: any, overrides: Record<string, unknown> = {}) {
  return {
    req: { payload, files: {} },
    data: {
      form: 'form-1',
      submissionData: [
        { field: 'name', value: 'Ada' },
        { field: 'email', value: 'ada@example.ca' },
        { field: 'message', value: 'Please shorten a hem.' },
      ],
    },
    ...overrides,
  };
}

const emails = [
  {
    emailTo: 'owner@example.ca',
    emailFrom: 'Studio <hello@example.ca>',
    replyTo: '"{{name}}" <{{email}}>',
    subject: 'New enquiry from {{name}}',
    includeAttachments: true,
    messageType: 'html',
    htmlMessage: '<p>{{name}} asked: {{message}}</p><p>Call {{macros-phone}}</p>',
  },
  {
    emailTo: '"{{name}}" <{{email}}>',
    emailFrom: 'Studio <hello@example.ca>',
    subject: 'Thanks, {{name}}',
    includeAttachments: false,
    messageType: 'html',
    htmlMessage: '<p>We received your message.</p>',
  },
];

test('form email service renders fields, macros and sender/reply-to values', async () => {
  const service = new FormEmailService();
  const result = await service.build([], params(fakePayload(emails)));

  assert.equal(result.length, 2);
  assert.equal(result[0].to, 'owner@example.ca');
  assert.equal(result[0].subject, 'New enquiry from Ada');
  assert.equal(result[0].replyTo, '"Ada" <ada@example.ca>');
  assert.match(result[0].html, /Ada asked: Please shorten a hem/);
  assert.match(result[0].html, /902-555-0100/);
  assert.equal(result[1].to, '"Ada" <ada@example.ca>');
  assert.equal(result[1].subject, 'Thanks, Ada');
});

test('form email service resolves the email macro in the recipient and sender', async () => {
  const service = new FormEmailService();
  const result = await service.build(
    [],
    params(
      fakePayload([
        {
          emailTo: 'Studio <{{macros-email}}>',
          emailFrom: 'Studio <{{macros-email}}>',
          subject: 'New enquiry',
          messageType: 'html',
          htmlMessage: '<p>{{name}}</p>',
        },
      ]),
    ),
  );

  assert.equal(result[0].to, 'Studio <hello@example.ca>');
  assert.equal(result[0].from, 'Studio <hello@example.ca>');
});

test('form email service attaches request files only to emails with includeAttachments enabled', async () => {
  const service = new FormEmailService();
  const payload = fakePayload([
    {
      emailTo: '"{{name}}" <{{email}}>',
      emailFrom: 'Studio <hello@example.ca>',
      subject: 'Thanks, {{name}}',
      includeAttachments: false,
      messageType: 'html',
      htmlMessage: '<p>We received your message.</p>',
    },
    {
      emailTo: 'owner@example.ca',
      emailFrom: 'Studio <hello@example.ca>',
      subject: 'New enquiry from {{name}}',
      includeAttachments: true,
      messageType: 'html',
      htmlMessage: '<p>{{name}} asked: {{message}}</p>',
    },
  ]);
  const result = await service.build(
    [],
    params(payload, {
      req: {
        payload,
        files: {
          references: {
            name: 'reference.jpg',
            data: Buffer.from('image-bytes'),
            mimetype: 'image/jpeg',
          },
        },
      },
    }),
  );

  assert.equal((result[0] as any).attachments, undefined);
  assert.equal((result[1] as any).attachments.length, 1);
  assert.equal((result[1] as any).attachments[0].filename, 'reference.jpg');
  assert.equal((result[1] as any).attachments[0].contentType, 'image/jpeg');
});

test('form email service falls back to the original emails when the form is unavailable', async () => {
  const service = new FormEmailService();
  const original = [{ to: 'existing@example.ca' }] as any;
  const noPayload = await service.build(original, {
    data: { form: 'form-1', submissionData: [] },
  });
  assert.equal(noPayload, original);

  const missingForm = await service.build(original, params(fakePayload([]), {
    req: { payload: fakePayload([]), files: {} },
  }));
  assert.equal(missingForm, original);
});

test('form email service builds Lexical rich-text messages', async () => {
  const service = new FormEmailService();
  const richText = {
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [{ type: 'text', text: 'Rich body for {{name}}.', version: 1 }],
        },
      ],
    },
  };
  const result = await service.build(
    [],
    params(
      fakePayload([
        {
          emailTo: 'owner@example.ca',
          subject: 'Rich message',
          messageType: 'rich_text',
          message: richText,
        },
      ]),
    ),
  );

  assert.match(result[0].html, /Rich body for Ada/);
});

test('form email service handles missing templates without throwing', async () => {
  const service = new FormEmailService();
  const result = await service.build(
    [],
    params(
      fakePayload([
        {
          emailTo: 'owner@example.ca',
          subject: 'Broken {{#if}}',
          messageType: 'html',
          htmlMessage: '{{#if}}',
        },
      ]),
    ),
  );

  assert.equal(result.length, 1);
  assert.equal(result[0].subject, '');
  assert.equal(result[0].html, '');
});
