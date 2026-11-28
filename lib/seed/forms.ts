import type { Payload } from 'payload';
import { COMPANY } from '@/data/company';
import {
  EMAIL_THEME,
  emailButton,
  emailDocument,
  emailFooter,
  emailHeader,
  emailLabel,
} from '@/lib/email/layout';

const contactFieldRow = (label: string, value: string) =>
  `<tr><td style="width:132px;padding:14px 18px 14px 0;border-bottom:1px solid ${EMAIL_THEME.rule};font-family:${EMAIL_THEME.mono};font-size:10px;font-weight:700;letter-spacing:0.12em;line-height:1.5;text-transform:uppercase;color:${EMAIL_THEME.primaryStrong};vertical-align:top;">${label}</td><td style="padding:14px 0;border-bottom:1px solid ${EMAIL_THEME.rule};font-family:${EMAIL_THEME.sans};font-size:16px;line-height:1.6;color:${EMAIL_THEME.ink};">${value}</td></tr>`;

const fieldTable = (rows: string) =>
  `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:separate;border-spacing:0;background:#fff;border:1px solid ${EMAIL_THEME.rule};border-radius:18px;overflow:hidden;">${rows}</table>`;

const footer = (note: string) =>
  emailFooter({
    brand: COMPANY.brand,
    location: COMPANY.location.summary,
    note,
  });

export const contactAdminHtml = emailDocument({
  title: 'New enquiry',
  preheader: 'New enquiry from {{name}}.',
  content: `${emailHeader({ brand: COMPANY.brand, href: COMPANY.url })}
      <tr><td class="email-tight" style="padding:36px 8px 0;">
        ${emailLabel('New enquiry')}
        <h1 class="email-title" style="margin:0 0 10px;color:${EMAIL_THEME.primaryStrong};font-family:${EMAIL_THEME.serif};font-size:38px;font-weight:400;letter-spacing:-0.02em;line-height:1.1;">{{name}}</h1>
        <p style="margin:0;color:${EMAIL_THEME.muted};font-family:${EMAIL_THEME.sans};font-size:14px;line-height:1.6;">Submitted {{now}}</p>
      </td></tr>
      <tr><td class="email-tight" style="padding:28px 8px 0;">
        ${fieldTable(`
          ${contactFieldRow('Name', '{{name}}')}
          ${contactFieldRow('Email', '<a href="mailto:{{email}}" style="color:' + EMAIL_THEME.primaryStrong + ';">{{email}}</a>')}
          {{#if phone}}${contactFieldRow('Phone', '<a href="tel:{{phone}}" style="color:' + EMAIL_THEME.primaryStrong + ';">{{phone}}</a>')}{{/if}}
          ${contactFieldRow('Service', '{{type}}')}
        `)}
        <h2 style="margin:34px 0 12px;color:${EMAIL_THEME.primaryStrong};font-family:${EMAIL_THEME.serif};font-size:26px;font-weight:400;line-height:1.25;">Message</h2>
        <div style="background:#fff;border:1px solid ${EMAIL_THEME.rule};border-left:4px solid ${EMAIL_THEME.primary};border-radius:18px;padding:16px 18px;color:${EMAIL_THEME.body};font-family:${EMAIL_THEME.sans};font-size:16px;line-height:1.75;white-space:pre-wrap;">{{message}}</div>
        ${emailButton('mailto:{{email}}', 'Reply to {{name}}')}
      </td></tr>
      ${footer(`Sent from the contact form at <a href="${COMPANY.url}" style="color:${EMAIL_THEME.primaryStrong};text-decoration:underline;">${COMPANY.domain}</a>.`)}`,
});

export const contactCustomerHtml = emailDocument({
  title: 'Thanks for getting in touch',
  preheader: 'We have your message and will reply within one business day.',
  content: `${emailHeader({ brand: COMPANY.brand, href: COMPANY.url })}
      <tr><td class="email-tight" style="padding:36px 8px 0;">
        ${emailLabel('Message received')}
        <h1 class="email-title" style="margin:0;color:${EMAIL_THEME.primaryStrong};font-family:${EMAIL_THEME.serif};font-size:38px;font-weight:400;letter-spacing:-0.02em;line-height:1.1;">Thanks for getting in touch, {{name}}</h1>
      </td></tr>
      <tr><td class="email-tight" style="padding:26px 8px 0;color:${EMAIL_THEME.body};font-family:${EMAIL_THEME.sans};font-size:16px;line-height:1.75;">
        <p style="margin:0 0 16px;">We have your message and will reply within one business day. If anything changes in the meantime, just reply to this email and it will reach us directly.</p>
        <h2 style="margin:30px 0 12px;color:${EMAIL_THEME.primaryStrong};font-family:${EMAIL_THEME.serif};font-size:26px;font-weight:400;line-height:1.25;">What you sent us</h2>
        ${fieldTable(`
          ${contactFieldRow('Service', '{{type}}')}
          {{#if phone}}${contactFieldRow('Phone', '<a href="tel:{{phone}}" style="color:' + EMAIL_THEME.primaryStrong + ';">{{phone}}</a>')}{{/if}}
        `)}
        <div style="margin-top:20px;background:#fff;border:1px solid ${EMAIL_THEME.rule};border-left:4px solid ${EMAIL_THEME.primary};border-radius:18px;padding:16px 18px;white-space:pre-wrap;">{{message}}</div>
        <p style="margin:26px 0 0;">You can also call us on <a href="${COMPANY.phoneHref}" style="color:${EMAIL_THEME.primaryStrong};">${COMPANY.phone}</a> or email <a href="mailto:${COMPANY.email}" style="color:${EMAIL_THEME.primaryStrong};">${COMPANY.email}</a>.</p>
        <p style="margin:24px 0 0;color:${EMAIL_THEME.primaryStrong};font-family:${EMAIL_THEME.serif};font-size:20px;line-height:1.5;">With care,<br />${COMPANY.brand}</p>
      </td></tr>
      ${footer(`This is an automated confirmation. Replies go to <a href="mailto:${COMPANY.email}" style="color:${EMAIL_THEME.primaryStrong};text-decoration:underline;">${COMPANY.email}</a>.`)}`,
});

const inboxMailbox = `"${COMPANY.brand}" <${process.env.EMAIL_TO || COMPANY.email}>`;

const FORM_DEFINITIONS = [
  {
    title: 'Contact',
    buttonLabel: 'Send message',
    fields: [
      { name: 'name', label: 'Your name', blockType: 'text', required: true, width: 50 },
      { name: 'email', label: 'Email', blockType: 'email', required: true, width: 50 },
      { name: 'phone', label: 'Phone (optional)', blockType: 'text', required: false, width: 50 },
      { name: 'type', label: 'What can we help with?', blockType: 'select', required: true, width: 50, options: [{ label: 'Alterations', value: 'Alterations' }, { label: 'Special occasion', value: 'Special occasion' }, { label: 'Custom sewing', value: 'Custom sewing' }, { label: 'Embroidery', value: 'Embroidery' }, { label: 'Upholstery', value: 'Upholstery' }, { label: 'Not sure yet', value: 'Not sure yet' }] },
      { name: 'message', label: 'Message', blockType: 'textarea', required: true, width: 100 },
      {
        name: 'references',
        label: 'Reference photos, folders or PDF files (optional)',
        blockType: 'upload',
        uploadCollection: 'form-uploads',
        mimeTypes: [{ mimeType: 'image/*' }, { mimeType: 'application/pdf' }],
        maxFileSize: 10 * 1024 * 1024,
        maxFiles: 3,
        dropzoneTitle: 'Add folder or PDF file',
        multiple: true,
        required: false,
        width: 100,
      },
    ],
  },
];

export const FORM_COUNT = FORM_DEFINITIONS.length;

export async function seedForms(
  payload: Payload,
): Promise<{ contactFormId: string | number | null; count: number }> {
  let contactFormId: string | number | null = null;
  let count = 0;

  for (const form of FORM_DEFINITIONS) {
    const data: any = {
      title: form.title,
      submitButtonLabel: form.buttonLabel,
      confirmationType: 'message',
      confirmationMessage: {
        root: {
          type: 'root',
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          children: [{
            type: 'paragraph',
            version: 1,
            children: [{
              type: 'text',
              text: 'Thanks. We will reply within one business day.',
              version: 1,
            }],
          }],
        },
      },
      fields: form.fields,
      emails: [
        {
          emailTo: inboxMailbox,
          replyTo: '"{{name}}" <{{email}}>',
          emailFrom: `${COMPANY.brand} <${COMPANY.email}>`,
          subject: 'New enquiry from {{name}}',
          messageType: 'html',
          htmlMessage: contactAdminHtml,
        },
        {
          emailTo: '"{{name}}" <{{email}}>',
          replyTo: inboxMailbox,
          emailFrom: `${COMPANY.brand} <${COMPANY.email}>`,
          subject: `Thanks for getting in touch with ${COMPANY.brand}`,
          messageType: 'html',
          htmlMessage: contactCustomerHtml,
        },
      ],
    };
    const created = await payload.create({ collection: 'forms', data, overrideAccess: true });
    count += 1;
    if (form.title === 'Contact') contactFormId = created.id;
  }

  return { contactFormId, count };
}
