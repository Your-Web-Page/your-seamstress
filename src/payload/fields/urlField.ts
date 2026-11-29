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
 * A plain URL text field for values that are not editorial links. Link groups
 * use the macro-capable rich-text URL field instead.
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
          : 'Enter a full URL.'),
  };
}
