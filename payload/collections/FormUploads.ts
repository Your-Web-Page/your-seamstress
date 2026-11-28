import { readFile } from 'node:fs/promises';
import { APIError, type CollectionConfig } from 'payload';
import {
  scanBuffer,
  VirusScanUnavailableError,
} from '@/lib/security/scan-file';

export const FormUploads: CollectionConfig = {
  slug: 'form-uploads',
  labels: { singular: 'Form upload', plural: 'Form uploads' },
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'mimeType', 'filesize', 'createdAt'],
    description:
      'Files uploaded through public forms. These are kept separate from the media library.',
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeValidate: [
      async ({ data, req }) => {
        const file = req.file;
        if (!file) return data;

        let content = file.data;
        if ((!content || content.length === 0) && file.tempFilePath) {
          try {
            content = await readFile(file.tempFilePath);
          } catch {
            throw new APIError(
              'The uploaded file could not be read for scanning. Please try again.',
              503,
            );
          }
        }

        if (!content?.length) {
          throw new APIError(
            'The uploaded file could not be scanned. Please try again.',
            503,
          );
        }

        try {
          const result = await scanBuffer(content);
          if (!result.clean) {
            throw new APIError(
              `The uploaded file did not pass the virus scan${result.signature ? ` (${result.signature})` : ''}.`,
              400,
            );
          }
        } catch (error) {
          if (error instanceof APIError) throw error;
          if (error instanceof VirusScanUnavailableError) {
            throw new APIError(
              'File scanning is temporarily unavailable. Please try again.',
              503,
            );
          }
          throw new APIError('The uploaded file could not be scanned. Please try again.', 503);
        }

        return data;
      },
    ],
  },
  upload: {
    // Public forms accept any file type: images, PDFs and embroidery formats.
  },
  fields: [],
};
