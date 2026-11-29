/** Module for form builder (payload/plugins/formBuilder.ts). */
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder';
import { APIError, type CollectionBeforeValidateHook, type Field } from 'payload';
import { formEmailService } from '@/lib/email/FormEmailService';

/** MutableBlock type. */
type MutableBlock = {
  fields?: MutableField[];
  slug?: string;
  [key: string]: unknown;
};

/** MutableField type. */
type MutableField = {
  admin?: Record<string, unknown>;
  blocks?: MutableBlock[];
  fields?: MutableField[];
  name?: string;
  [key: string]: unknown;
};

/** UploadFormField type. */
type UploadFormField = {
  blockType?: string;
  label?: string;
  maxFiles?: number | null;
  multiple?: boolean;
  name?: string;
};

const emailsDescription =
  "Send custom emails when the form submits. Use comma separated lists to send the same email to multiple recipients. To reference a value from this form, wrap that field's name with double curly brackets, i.e. {{firstName}}. Handlebars expressions are supported.";

/**
 * The form builder ships a date block but no time block. Add the matching
 * block so a form can collect an optional appointment time.
 */
const TIME_BLOCK: MutableBlock = {
  slug: 'time',
  labels: { singular: 'Time', plural: 'Times' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', label: 'Name', required: true, admin: { width: '50%' } },
        { name: 'label', type: 'text', label: 'Label', localized: true, admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'width', type: 'number', label: 'Field Width', admin: { width: '50%' } },
        { name: 'required', type: 'checkbox', label: 'Required', admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'placeholder', type: 'text', label: 'Placeholder', admin: { width: '50%' } },
        { name: 'defaultValue', type: 'text', label: 'Default Value', admin: { width: '50%' } },
      ],
    },
  ],
};

/** extendUploadField. */
function extendUploadField(field: MutableField): MutableField {
  if (field.name !== 'fields' || !Array.isArray(field.blocks)) return field;

  return {
    ...field,
    blocks: field.blocks.map((block) => {
      if (block.slug !== 'upload') return block;
      if (block.fields?.some((child) => child.name === 'maxFiles')) return block;

      return {
        ...block,
        fields: [
          ...(block.fields ?? []),
          {
            name: 'dropzoneTitle',
            type: 'text',
            label: 'Upload box title',
            admin: {
              width: '50%',
            },
          },
          {
            name: 'maxFiles',
            type: 'number',
            label: 'Maximum files',
            min: 1,
            admin: {
              condition: (_: unknown, siblingData: { multiple?: boolean }) =>
                Boolean(siblingData?.multiple),
              width: '50%',
            },
          },
        ],
      };
    }),
  };
}

/** extendEmailsField. */
function extendEmailsField(field: MutableField): MutableField {
  if (field.name !== 'emails') return field;

  return {
    ...field,
    admin: { ...(field.admin ?? {}), description: emailsDescription },
    fields: (field.fields ?? []).flatMap((child) => {
      if (child.name !== 'message') return [child];

      return [
        {
  name: 'includeAttachments',
  type: 'checkbox',
  label: 'Attach uploaded files',
  defaultValue: false,
  admin: {
    description:
      'Include files uploaded with the submission as attachments on this email.',
  },
},
{
          name: 'messageType',
          type: 'select',
          required: true,
          options: [
            { label: 'Rich Text', value: 'rich_text' },
            { label: 'Custom HTML', value: 'html' },
          ],
        },
        {
          ...child,
          admin: {
            ...(child.admin ?? {}),
            condition: (_: unknown, siblingData: { messageType?: string }) =>
              siblingData?.messageType !== 'html',
          },
        },
        {
          name: 'htmlMessage',
          type: 'code',
          label: 'HTML Message',
          admin: {
            language: 'html',
            condition: (_: unknown, siblingData: { messageType?: string }) =>
              siblingData?.messageType === 'html',
          },
        },
      ];
    }),
  };
}

/** extendTimeField. */
function extendTimeField(field: MutableField): MutableField {
  if (field.name !== 'fields' || !Array.isArray(field.blocks)) return field;
  if (field.blocks.some((block) => block.slug === 'time')) return field;

  return { ...field, blocks: [...field.blocks, TIME_BLOCK] };
}

const validateUploadCount: CollectionBeforeValidateHook = async ({ data, req }) => {
  const formRef = data?.form;
  const formId = typeof formRef === 'string' ? formRef : formRef?.id;
  if (!formId) return data;

  let form: { fields?: UploadFormField[] | null };
  try {
    form = (await req.payload.findByID({
      collection: 'forms',
      id: formId,
      depth: 0,
      overrideAccess: true,
      req,
    })) as { fields?: UploadFormField[] | null };
  } catch {
    return data;
  }

  const files = req.files ?? {};
  for (const field of form.fields ?? []) {
    if (field.blockType !== 'upload' || !field.name) continue;

    const value = files[field.name];
    const count = Array.isArray(value) ? value.length : value ? 1 : 0;
    const configured = Number(field.maxFiles);
    const limit = !field.multiple
      ? 1
      : Number.isFinite(configured) && configured >= 1
        ? configured
        : 3;

    if (count > limit) {
      throw new APIError(
        `${field.label || field.name} allows up to ${limit} ${limit === 1 ? 'file' : 'files'}.`,
        400,
      );
    }
  }

  return data;
};

/** createFormBuilderPlugin. */
export function createFormBuilderPlugin() {
  return formBuilderPlugin({
    defaultToEmail: process.env.EMAIL_TO,
    redirectRelationships: ['pages'],
    uploadCollections: ['form-uploads'],
    fields: {
      payment: false,
      state: false,
      country: true,
      date: true,
      upload: true,
    },
    formSubmissionOverrides: {
      admin: { group: 'Forms & Audience' },
      access: {
        read: ({ req }) => Boolean(req.user),
        create: () => true,
        update: ({ req }) => Boolean(req.user),
        delete: ({ req }) => Boolean(req.user),
      },
      hooks: {
        beforeValidate: [validateUploadCount],
      },
    },
    beforeEmail: (emails, params) => formEmailService.build(emails, params),
    formOverrides: {
      admin: { group: 'Forms & Audience' },
      fields: ({ defaultFields }) =>
        (defaultFields as unknown as MutableField[])
          .map(extendUploadField)
          .map(extendTimeField)
          .map(extendEmailsField) as unknown as Field[],
    },
  });
}
