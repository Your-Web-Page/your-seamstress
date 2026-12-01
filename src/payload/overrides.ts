/**
 * Demo overrides for testing a site's control over the core schema.
 *
 * The field-type changes are gated by `DEMO_OVERRIDES=1` so a normal `pnpm dev`
 * or `pnpm build` uses the untouched core schema. They must only ever run
 * against a disposable database, because changing a populated field's type
 * makes its stored data invalid; `assertDemoDatabase` enforces that.
 *
 * The demo covers three changes:
 *   1. `Navigation` link labels — core stores the header link text in a Lexical
 *      field; this project turns every header label into a plain text field.
 *      `linkLabelText` already accepts both shapes, so the header still renders.
 *   2. `Navigation.dropdownEyebrow` — the site header's single-line text field
 *      becomes a textarea. It stays a string, so the header keeps working.
 *   3. `Projects.challenge` — core defines it as Lexical rich text; this project
 *      turns it into a plain textarea. The public site never reads that field.
 */
import type { CollectionConfig, Field, GlobalConfig } from 'payload';

/** Whether this project should apply the demo schema overrides. */
export const demoOverridesEnabled = process.env.DEMO_OVERRIDES === '1';

/** Hosts that are safe to point a disposable demo database at. */
const LOCAL_DATABASE_HOSTS = new Set(['127.0.0.1', 'localhost', 'host.docker.internal']);

/**
 * Refuse to enable the demo overrides against anything but the database named
 * in `DEMO_OVERRIDES_DATABASE`. This is the difference between a demo and
 * corrupting the real dev/production content.
 */
export function assertDemoDatabase(databaseURI: string): void {
  const expected = process.env.DEMO_OVERRIDES_DATABASE?.trim();
  if (!expected) {
    throw new Error(
      'DEMO_OVERRIDES=1 requires DEMO_OVERRIDES_DATABASE=<disposable database name>.',
    );
  }

  // A name that does not look disposable is refused even when it matches, so
  // DEMO_OVERRIDES_DATABASE=payload cannot whitelist the real database.
  if (!/(demo|ci|test)/i.test(expected)) {
    throw new Error(
      'Refusing demo overrides: DEMO_OVERRIDES_DATABASE must name a disposable database (it must contain demo, ci or test).',
    );
  }

  let host = '';
  let name = '';
  try {
    const parsed = new URL(databaseURI);
    host = parsed.hostname;
    name = parsed.pathname.replace(/^\//, '');
  } catch {
    // Fall through to the refusal below.
  }

  if (!LOCAL_DATABASE_HOSTS.has(host) || name !== expected) {
    // Never interpolate the URI: it can contain credentials.
    throw new Error(
      `Refusing demo overrides: DATABASE_URI must point at the local database "${expected}", not "${name || '<unparsed>'}".`,
    );
  }
}

/** Count how many fields in a tree carry `name`; used to keep replacements unambiguous. */
function countFields(fields: Field[], name: string): number {
  let count = 0;
  for (const field of fields) {
    if ('name' in field && field.name === name) count += 1;
    count += countFields(
      [
        ...(field.type === 'tabs' ? field.tabs.flatMap((tab) => tab.fields) : []),
        ...(field.type === 'blocks' ? field.blocks.flatMap((block) => block.fields) : []),
        ...('fields' in field && Array.isArray(field.fields) ? field.fields : []),
      ],
      name,
    );
  }
  return count;
}

/**
 * Replace one uniquely named field anywhere in a field tree (tabs and blocks
 * included). It throws when the name is missing or ambiguous rather than
 * silently changing several fields that happen to share a name.
 */
function replaceField(fields: Field[], name: string, replacement: Field): Field[] {
  const matches = countFields(fields, name);
  if (matches !== 1) {
    throw new Error(
      `Demo override for "${name}" matched ${matches} fields; expected exactly one.`,
    );
  }

  return replaceFieldUnchecked(fields, name, replacement);
}

/** The recursion behind `replaceField`, after the single-match check has passed. */
function replaceFieldUnchecked(fields: Field[], name: string, replacement: Field): Field[] {
  return fields.map((field) => {
    if ('name' in field && field.name === name) return replacement;

    switch (field.type) {
      case 'tabs':
        return {
          ...field,
          tabs: field.tabs.map((tab) => ({
            ...tab,
            fields: replaceFieldUnchecked(tab.fields, name, replacement),
          })),
        };
      case 'blocks':
        return {
          ...field,
          blocks: field.blocks.map((block) => ({
            ...block,
            fields: replaceFieldUnchecked(block.fields, name, replacement),
          })),
        };
      case 'array':
      case 'collapsible':
      case 'group':
      case 'row':
        return { ...field, fields: replaceFieldUnchecked(field.fields, name, replacement) };
      default:
        return field;
    }
  });
}

/** Rewrite one rich-text link label as a plain text field. */
function toTextLabel(field: Field): Field {
  return {
    ...field,
    type: 'text',
    label: 'Text to display (site override: plain text)',
    admin: {
      ...field.admin,
      description:
        'Overridden in your-seamstress/src/payload/overrides.ts. Core defines link labels as Lexical rich text.',
    },
  } as Field;
}

/**
 * Replace the rich-text `label` inside link groups only (`link`, `ctaLink`).
 * Scoping to the group keeps an unrelated future `label` field untouched.
 */
function replaceLinkLabels(fields: Field[]): Field[] {
  return fields.map((field) => {
    if (
      field.type === 'group' &&
      'name' in field &&
      (field.name === 'link' || field.name === 'ctaLink')
    ) {
      return {
        ...field,
        fields: field.fields.map((child) =>
          'name' in child && child.name === 'label' && child.type === 'richText'
            ? toTextLabel(child)
            : child,
        ),
      };
    }

    switch (field.type) {
      case 'tabs':
        return {
          ...field,
          tabs: field.tabs.map((tab) => ({ ...tab, fields: replaceLinkLabels(tab.fields) })),
        };
      case 'blocks':
        return {
          ...field,
          blocks: field.blocks.map((block) => ({
            ...block,
            fields: replaceLinkLabels(block.fields),
          })),
        };
      case 'array':
      case 'collapsible':
      case 'group':
      case 'row':
        return { ...field, fields: replaceLinkLabels(field.fields) };
      default:
        return field;
    }
  });
}

/** Turn the Projects `challenge` rich-text field into a plain textarea. */
export function overrideProjectFields(collections: CollectionConfig[]): CollectionConfig[] {
  return collections.map((collection) =>
    collection.slug === 'projects'
      ? {
          ...collection,
          fields: replaceField(collection.fields, 'challenge', {
            name: 'challenge',
            type: 'textarea',
            label: 'Challenge (site override: plain text)',
            admin: {
              description:
                'Overridden in your-seamstress/src/payload/overrides.ts. Core defines this as Lexical rich text.',
            },
          }),
        }
      : collection,
  );
}

/** Turn the header's Lexical link labels and `dropdownEyebrow` into plain fields. */
export function overrideHeaderFields(globals: GlobalConfig[]): GlobalConfig[] {
  return globals.map((global) => {
    if (global.slug !== 'navigation') return global;

    const withTextLabels = replaceLinkLabels(global.fields);

    return {
      ...global,
      fields: replaceField(withTextLabels, 'dropdownEyebrow', {
        name: 'dropdownEyebrow',
        type: 'textarea',
        label: 'Dropdown eyebrow (site override: textarea)',
        admin: {
          description:
            'Overridden in your-seamstress/src/payload/overrides.ts. Core defines this as a single-line text field.',
        },
      }),
    };
  });
}
