/**
 * Site-owned rebinding of the globals core assembles.
 *
 * Core registers a Site tools dashboard and mounts the seed/cache panel inside
 * Settings. This site renders one dashboard that also owns the live-editing
 * switch, so its globals are adjusted here instead of patched in core.
 */
import type { Field, GlobalConfig } from 'payload';

/** Admin component for the Site tools dashboard. */
export const SITE_TOOLS_COMPONENT = '@/payload/components/admin/SiteTools#SiteTools';
/** Global whose UI field renders the dashboard. */
export const SITE_TOOLS_SLUG = 'site-tools';
/** Global holding the click-to-edit switch, now edited from the dashboard. */
export const LIVE_EDITING_SLUG = 'visual-editor';
/** Global that carries Settings. */
const SETTINGS_SLUG = 'settings';
/** UI field core mounts the seed/cache panel with. */
const SEED_TOOL_FIELD = 'seedTool';

/** The fields nested one level down inside a group, row, collapsible or array. */
function nestedFields(field: Field): Field[] | undefined {
  if (field.type === 'tabs' || field.type === 'blocks') return undefined;
  const candidate = (field as { fields?: unknown }).fields;
  return Array.isArray(candidate) ? (candidate as Field[]) : undefined;
}

/** Drop one named UI field wherever it sits, including inside tabs and blocks. */
function withoutUiField(fields: Field[], name: string): Field[] {
  const kept: Field[] = [];
  for (const field of fields) {
    if (field.type === 'ui' && field.name === name) continue;
    if (field.type === 'tabs') {
      kept.push({
        ...field,
        tabs: field.tabs.map((tab) => ({
          ...tab,
          fields: withoutUiField((tab as { fields?: Field[] }).fields ?? [], name),
        })),
      });
      continue;
    }
    if (field.type === 'blocks') {
      kept.push({
        ...field,
        blocks: field.blocks.map((block) => ({
          ...block,
          fields: withoutUiField(block.fields, name),
        })),
      });
      continue;
    }
    const nested = nestedFields(field);
    kept.push(nested ? ({ ...field, fields: withoutUiField(nested, name) } as Field) : field);
  }
  return kept;
}

/** Rebinds the dashboard's UI field to the site's component. */
function withSiteToolsComponent(fields: Field[]): Field[] {
  return fields.map((field) =>
    field.type === 'ui'
      ? {
          ...field,
          admin: {
            ...field.admin,
            components: { ...field.admin?.components, Field: SITE_TOOLS_COMPONENT },
          },
        }
      : field,
  );
}

/**
 * Rebind the globals the Site tools dashboard owns.
 *
 * - `site-tools` renders the site's dashboard component.
 * - `settings` no longer carries the seed/cache panel; it lives in Site tools.
 * - `visual-editor` stays registered for core's preview routes but leaves the
 *   sidebar, because its switch is one control on the dashboard.
 *
 * Every other global is returned untouched.
 */
export function extendSiteGlobals(globals: GlobalConfig[]): GlobalConfig[] {
  return globals.map((global) => {
    if (global.slug === SITE_TOOLS_SLUG) {
      return {
        ...global,
        admin: {
          ...global.admin,
          description:
            'Every tool that works behind the public site, including live editing, the content reseed and the cache clear. This page stores no content.',
        },
        fields: withSiteToolsComponent(global.fields),
      };
    }
    if (global.slug === SETTINGS_SLUG) {
      return { ...global, fields: withoutUiField(global.fields, SEED_TOOL_FIELD) };
    }
    if (global.slug === LIVE_EDITING_SLUG) {
      return { ...global, admin: { ...global.admin, hidden: true } };
    }
    return global;
  });
}
