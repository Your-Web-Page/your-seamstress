import assert from 'node:assert/strict';
import test from 'node:test';
import type { Field } from 'payload';
import { macroFieldKind } from '@your-web-page/yourweb-core/payload/plugins/macroValidation';
import { Faqs } from '@/collections/Faqs';
import { Pages } from '@/collections/Pages';
import { Posts } from '@/collections/Posts';
import { Projects } from '@/collections/Projects';
import { Services } from '@/collections/Services';
import { Testimonials } from '@/collections/Testimonials';
import { siteTaxonomies } from '@/collections/taxonomies';
import { pageLayoutField } from '@/payload/fields/pageLayout';

/** One text-bearing field and whether it opted into macros. */
type Audited = {
  path: string;
  type: string;
  macroAware: boolean;
  /** A plain address built with urlField, which is not editorial copy. */
  plainUrl: boolean;
};

const TEXT_TYPES = new Set(['text', 'textarea', 'richText']);

/** Every text-bearing field in a field tree, with its dotted path. */
function audit(fields: Field[], base = '', found: Audited[] = []): Audited[] {
  for (const field of fields) {
    const shape = field as Field & {
      name?: string;
      fields?: Field[];
      tabs?: Array<{ fields?: Field[] }>;
      blocks?: Array<string | { slug?: string; fields?: Field[] }>;
    };
    const path = shape.name ? (base ? `${base}.${shape.name}` : shape.name) : base;
    if (TEXT_TYPES.has(field.type)) {
      found.push({
        path,
        type: field.type,
        macroAware: macroFieldKind(field) !== undefined,
        plainUrl: field.custom?.urlField === true,
      });
    }
    if (Array.isArray(shape.fields)) audit(shape.fields, path, found);
    for (const tab of shape.tabs ?? []) audit(tab.fields ?? [], path, found);
    for (const block of shape.blocks ?? []) {
      if (typeof block === 'string') continue;
      audit(
        block.fields ?? [],
        path ? `${path}.${block.slug}` : String(block.slug ?? ''),
        found,
      );
    }
  }
  return found;
}

const schemas = [
  { label: 'pages', fields: Pages.fields },
  { label: 'services', fields: Services.fields },
  { label: 'projects', fields: Projects.fields },
  { label: 'posts', fields: Posts.fields },
  { label: 'faqs', fields: Faqs.fields },
  { label: 'testimonials', fields: Testimonials.fields },
  ...siteTaxonomies.map((collection) => ({
    label: collection.slug,
    fields: collection.fields,
  })),
  { label: 'page-layout', fields: [pageLayoutField] },
];

/** Values that address content rather than read as copy. */
function isStructural(schema: string, path: string): boolean {
  // Slugs, fallback entry ids and the machine-readable ISO date feeds use.
  if (/(^|\.)slug$/.test(path)) return true;
  if (/(^|\.)keyId$/.test(path)) return true;
  return schema === 'posts' && /(^|\.)isoDate$/.test(path);
}

test('every site text field offers the macro editor or macro tokens', () => {
  const audited = schemas.flatMap(({ label, fields }) =>
    audit(fields).map((field) => ({ schema: label, ...field })),
  );
  assert.ok(audited.length > 40, 'the field walk found no site text fields');

  const unmarked = audited
    .filter(
      (field) =>
        !field.macroAware && !field.plainUrl && !isStructural(field.schema, field.path),
    )
    .map((field) => `${field.schema}:${field.path} (${field.type})`);

  assert.deepEqual(
    unmarked,
    [],
    `Text fields that do not accept macros:\n${unmarked.join('\n')}`,
  );
});
