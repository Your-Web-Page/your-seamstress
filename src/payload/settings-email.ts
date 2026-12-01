/**
 * The site-owned Email tab on Social Integration.
 *
 * Social Integration is the site-wide switch and connection page. The subject,
 * sender and HTML live on each group's Publishing defaults page, and the
 * contact address lives in the Email macro, so Settings no longer owns an
 * address of its own.
 */
import type { GlobalConfig } from 'payload';

/**
 * The Email tab appended to the core Social Integration global.
 *
 * Social Integration is the site-wide switch and connection page. The
 * subject, sender and HTML now live on each group's Publishing defaults page.
 */
const socialEmailTab = {
  label: 'Email',
  fields: [
    {
      name: 'email',
      type: 'group' as const,
      label: 'Email',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox' as const,
          label: 'Enable email',
          defaultValue: true,
          admin: {
            description:
              'The site-wide switch. Each group also has its own email switch under its Publishing defaults.',
          },
        },
        // Kept only so an existing site keeps its old email copy until the
        // publishing defaults are seeded or saved. These are not editable here.
        { name: 'title', type: 'text' as const, admin: { hidden: true } },
        { name: 'fromName', type: 'text' as const, admin: { hidden: true } },
        { name: 'fromEmail', type: 'email' as const, admin: { hidden: true } },
        { name: 'template', type: 'code' as const, admin: { hidden: true } },
      ],
    },
  ],
};

/** Move the Email whole tab from core into this site. */
export function withSocialEmail(globals: GlobalConfig[]): GlobalConfig[] {
  return globals.map((global) => {
    if (global.slug !== 'social-integration') return global;

    const fields = global.fields.map((field) =>
      field.type === 'tabs'
        ? { ...field, tabs: [socialEmailTab as any, ...field.tabs] }
        : field,
    );
    return {
      ...global,
      fields: fields.some((field) => field.type === 'tabs')
        ? fields
        : [...fields, { type: 'tabs' as const, tabs: [socialEmailTab as any] }],
    };
  });
}
