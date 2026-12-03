import type { GlobalConfig } from 'payload';

/**
 * Admin switch for click-to-edit in previews.
 *
 * The public site is unaffected; this only decides whether draft previews show
 * the click-to-edit runtime and the field popup.
 */
export const VisualEditorSettings: GlobalConfig = {
  slug: 'visual-editor',
  label: 'Live editing',
  admin: {
    group: 'Site',
    description: 'Control click-to-edit while reviewing draft previews.',
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Enable click-to-edit in previews',
      defaultValue: true,
      admin: {
        description:
          'When off, clicking text and blocks in the admin live preview or the standalone /preview page does nothing. Reload an open preview after changing this. The public website is unaffected.',
      },
    },
  ],
};
