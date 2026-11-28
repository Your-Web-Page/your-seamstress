import type { TextField } from 'payload';
import { safeHref } from '../../lib/links';

type SingleTextField = Extract<TextField, { hasMany?: false }>;

type UrlFieldOptions = {
  name: string;
  label?: string;
  description?: string;
  required?: boolean;
  defaultValue?: string;
  validate?: SingleTextField['validate'];
  admin?: SingleTextField['admin'];
};

/**
 * A URL text field that accepts a full URL or a site path. Macros are for the
 * rich-text inline block, never for typed links or plain text fields.
 */
export function urlField({
  name,
  label = 'URL',
  description,
  required,
  defaultValue,
  validate,
  admin,
}: UrlFieldOptions): SingleTextField {
  return {
    name,
    type: 'text',
    ...(required ? { required: true } : {}),
    ...(defaultValue ? { defaultValue } : {}),
    admin: {
      ...admin,
      ...(description ? { description } : {}),
    },
    validate:
      validate ??
      ((value: unknown) =>
        !value || safeHref(value)
          ? true
          : 'Enter a full URL, a site path, a mailto: address or a tel: number.'),
  };
}
