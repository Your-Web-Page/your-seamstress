/**
 * One-time content migration for the two-name model.
 *
 * The site name is the full public name ("Your Seamstress and Embroidery").
 * The legal name is shorter ("Your Seamstress") and belongs in the footer
 * copyright, the Terms of Service, the Privacy Policy and the script hero on
 * the home page.
 *
 * The seed is the source of truth for new installs. Existing installs keep
 * their CMS documents, so this idempotent startup step moves the old values
 * into the new shape without touching copy the owner has edited.
 */
import { randomUUID } from 'node:crypto';
import type { CollectionSlug, GlobalSlug, Payload } from 'payload';
import { COMPANY } from './company';
import { migrateStoredVersions } from './brand-name-versions';

const LEGACY_SITE_NAME = 'Your Seamstress';
const BRAND_TOKEN = '{{macros-brand}}';
const SITE_NAME_TOKEN = '{{macros-site-name}}';
const LEGAL_NAME_TOKEN = '{{macros-legal-name}}';
const TOKENIZED_TRADE_NAME_STATEMENT =
  `${SITE_NAME_TOKEN} is a trade name of ${LEGAL_NAME_TOKEN}.`;
const LEGACY_TRADE_NAME_STATEMENT =
  'Tailoring and custom embroidery in Charlottetown, PEI.';
const NAME_TOKEN = /\{\{\s*macros-(?:brand|site-name|legal-name)\s*\}\}/gi;
const SITE_REFERENCE_TOKEN = /\{\{\s*macros-(?:brand|site-name)\s*\}\}/gi;
const LEGAL_PAGE_TITLES = {
  privacy: 'Privacy Policy',
  terms: 'Terms of Service',
} as const;

type MacroDoc = {
  id: string | number;
  key?: string | null;
  title?: string | null;
  value?: string | null;
};

type MacroIds = {
  brandId?: string;
  legalId?: string;
  siteId?: string;
};

type Replacement = { value: unknown; changed: boolean };

type FindWhere = NonNullable<Parameters<Payload['find']>[0]['where']>;
type UpdateGlobalData = Parameters<Payload['updateGlobal']>[0]['data'];

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/** Read a macro id from a plain id or Payload's relationship wrapper. */
function macroReferenceId(value: unknown): string | undefined {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  if (record.id !== undefined && record.id !== null) return String(record.id);
  if ('value' in record) return macroReferenceId(record.value);
  return undefined;
}

/**
 * Replace name tokens inside one Lexical text node with the legal-name block.
 *
 * Legal copy is rich text. A token in a text node is only a string helper;
 * splitting it into an inline macro block is what the editor inserts and what
 * keeps the value live when the macro is updated.
 */
function macroTextNodes(
  node: Record<string, unknown>,
  macroId: string | undefined,
  pattern: RegExp,
  idPrefix: string,
): unknown[] | null {
  if (node.type !== 'text' || typeof node.text !== 'string' || !macroId) return null;
  const matches = [...node.text.matchAll(pattern)];
  if (!matches.length) return null;

  const children: unknown[] = [];
  let last = 0;
  for (const match of matches) {
    const start = match.index ?? 0;
    if (start > last) children.push({ ...node, text: node.text.slice(last, start) });
    children.push({
      type: 'inlineBlock',
      version: 1,
      fields: {
        blockType: 'macro',
        macro: macroId,
        id: `${idPrefix}-${randomUUID()}`,
      },
    });
    last = start + match[0].length;
  }
  if (last < node.text.length) children.push({ ...node, text: node.text.slice(last) });
  return children.length ? children : null;
}

/** How one name rule rewrites tokens and macro blocks. */
type NameReferenceRule = {
  /** Token pattern to find in plain strings and Lexical text nodes. */
  tokenPattern: RegExp;
  /** Canonical token written for plain-text fields. */
  token: string;
  /** Macro id written into rich-text blocks. */
  macroId?: string;
  /** Existing block ids that should be redirected to `macroId`. */
  sourceMacroIds: (string | undefined)[];
  /** Prefix for ids created when a token becomes a block. */
  idPrefix: string;
};

/**
 * Walk any Payload value once and rewrite its name references.
 *
 * Plain strings keep the token form. Lexical text-node tokens become inline
 * Macro blocks, and existing blocks move to the canonical macro. The walk is
 * shared so site-name and legal-name rules cannot drift apart.
 */
function rewriteNameReferences(value: unknown, rule: NameReferenceRule): Replacement {
  if (typeof value === 'string') {
    const next = value.replace(rule.tokenPattern, rule.token);
    return { value: next, changed: next !== value };
  }

  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const result = rewriteNameReferences(item, rule);
      if (result.changed) changed = true;
      return result.value;
    });
    return { value: changed ? next : value, changed };
  }

  if (!isPlainObject(value)) return { value, changed: false };

  // A real macro block is the form that should survive editing. Redirect an
  // old brand (or a site-name block on legal copy) without flattening it.
  if (
    rule.macroId &&
    value.type === 'inlineBlock' &&
    isPlainObject(value.fields) &&
    value.fields.blockType === 'macro'
  ) {
    const referenceId = macroReferenceId(value.fields.macro);
    if (referenceId && rule.sourceMacroIds.includes(referenceId)) {
      return {
        value: { ...value, fields: { ...value.fields, macro: rule.macroId } },
        changed: true,
      };
    }
  }

  let changed = false;
  const next: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    // A Lexical text node is the only place a token can be upgraded to a
    // block. Expand the containing children array instead of replacing the
    // text node with an array inside the node itself.
    if (key === 'children' && Array.isArray(child)) {
      const children: unknown[] = [];
      let childrenChanged = false;
      for (const item of child) {
        if (isPlainObject(item)) {
          const blocks = macroTextNodes(item, rule.macroId, rule.tokenPattern, rule.idPrefix);
          if (blocks) {
            children.push(...blocks);
            childrenChanged = true;
            continue;
          }
        }
        const result = rewriteNameReferences(item, rule);
        children.push(result.value);
        if (result.changed) childrenChanged = true;
      }
      next[key] = childrenChanged ? children : child;
      if (childrenChanged) changed = true;
      continue;
    }

    const result = rewriteNameReferences(child, rule);
    next[key] = result.value;
    if (result.changed) changed = true;
  }
  return { value: changed ? next : value, changed };
}

/**
 * Replace brand tokens and brand macro blocks with the legal name.
 *
 * Legal pages should read as the legal entity throughout, including a manual
 * macro block that points at the brand macro. Tokens inside Lexical text nodes
 * become real macro blocks; plain-text fields keep the token form because they
 * cannot store blocks.
 */
export function replaceBrandWithLegal(value: unknown, ids: MacroIds = {}): Replacement {
  return rewriteNameReferences(value, {
    tokenPattern: NAME_TOKEN,
    token: LEGAL_NAME_TOKEN,
    macroId: ids.legalId,
    sourceMacroIds: [ids.brandId, ids.siteId],
    idPrefix: 'legal-name',
  });
}

/**
 * Consolidate every site-name reference on the old brand macro into the one
 * site-name macro. Rich-text tokens become real macro blocks; plain-text
 * fields keep the token form because they cannot store blocks.
 */
export function replaceSiteNameReferences(
  value: unknown,
  ids: MacroIds = {},
): Replacement {
  return rewriteNameReferences(value, {
    tokenPattern: SITE_REFERENCE_TOKEN,
    token: SITE_NAME_TOKEN,
    macroId: ids.siteId,
    sourceMacroIds: ids.brandId ? [ids.brandId] : [],
    idPrefix: 'site-name',
  });
}

/** Point the home page's script hero at the legal-name macro. */
export function migrateHomeLayout(layout: unknown): Replacement {
  if (!Array.isArray(layout)) return { value: layout, changed: false };

  let changed = false;
  const next = layout.map((block) => {
    if (!isPlainObject(block) || block.blockType !== 'hero' || typeof block.title !== 'string') {
      return block;
    }

    // Older home headings sometimes embedded the brand token in extra copy
    // (for example "{{macros-brand}} n more"). Convert just the name token so
    // the owner's surrounding words stay intact.
    if (/\{\{\s*macros-(?:brand|site-name)\s*\}\}/i.test(block.title)) {
      const title = block.title.replace(
        /\{\{\s*macros-(?:brand|site-name)\s*\}\}/gi,
        LEGAL_NAME_TOKEN,
      );
      if (title !== block.title) {
        changed = true;
        return { ...block, title };
      }
    }

    if (
      block.title === COMPANY.brand ||
      block.title === COMPANY.seoName ||
      block.title === COMPANY.legal.entity
    ) {
      changed = true;
      return { ...block, title: LEGAL_NAME_TOKEN };
    }
    return block;
  });
  return { value: changed ? next : layout, changed };
}

/**
 * Build the patch for a page. Home only changes the hero title; legal pages
 * change their page copy and SEO strings to the legal name.
 */
export function migratePageBrandNames(
  page: Record<string, unknown>,
  slug: string,
  ids: MacroIds = {},
): { data: Record<string, unknown>; changed: boolean } {
  if (slug === 'home') {
    const layout = migrateHomeLayout(page.layout);
    return layout.changed ? { data: { layout: layout.value }, changed: true } : { data: {}, changed: false };
  }

  if (slug !== 'privacy' && slug !== 'terms') return { data: {}, changed: false };

  const layout = replaceBrandWithLegal(page.layout, ids);
  const meta = replaceBrandWithLegal(page.meta, ids);
  let metaChanged = meta.changed;

  // The core SEO title already appends the site name. Keeping the legal name
  // in the page title would print both names back to back, so only the legal
  // copy and description carry it now.
  if (isPlainObject(meta.value)) {
    const title = meta.value.title;
    const previousTitles = [
      `Privacy Policy | ${LEGAL_NAME_TOKEN} in Charlottetown, PEI`,
      `Privacy Policy | ${SITE_NAME_TOKEN} in Charlottetown, PEI`,
      `Terms of Service | ${LEGAL_NAME_TOKEN} Tailoring in PEI`,
      `Terms of Service | ${SITE_NAME_TOKEN} Tailoring in PEI`,
      'Privacy Policy | Charlottetown, PEI',
      'Terms of Service | Tailoring in Charlottetown, PEI',
    ];
    const alreadyFinalTitle = title === LEGAL_PAGE_TITLES[slug];
    if (
      typeof title === 'string' &&
      !alreadyFinalTitle &&
      previousTitles.includes(title)
    ) {
      meta.value = { ...meta.value, title: LEGAL_PAGE_TITLES[slug] };
      metaChanged = true;
    }
  }

  if (!layout.changed && !metaChanged) return { data: {}, changed: false };

  return {
    data: {
      ...(layout.changed ? { layout: layout.value } : {}),
      ...(metaChanged ? { meta: meta.value } : {}),
    },
    changed: true,
  };
}

async function findMacro(
  payload: Payload,
  key: string,
): Promise<MacroDoc | undefined> {
  const result = await payload.find({
    collection: 'macros',
    where: { key: { equals: key } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  return result.docs[0] as MacroDoc | undefined;
}

async function ensureMacro(
  payload: Payload,
  key: string,
  title: string,
  value: string,
  legacyValue?: string,
): Promise<MacroDoc | undefined> {
  const existing = await findMacro(payload, key);
  if (!existing) {
    try {
      const created = await payload.create({
        collection: 'macros',
        data: { title, key, value },
        overrideAccess: true,
      });
      payload.logger.info(`[brand-names] created the ${key} macro.`);
      return created as MacroDoc;
    } catch (error) {
      payload.logger.error(
        `[brand-names] could not create the ${key} macro: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
      return findMacro(payload, key);
    }
  }

  // Only rewrite the exact legacy value. A value the owner has already edited
  // is left alone, which keeps this migration safe to run on every boot.
  if (legacyValue !== undefined && existing.value === legacyValue && existing.value !== value) {
    const updated = await payload.update({
      collection: 'macros',
      id: existing.id,
      data: { value },
      overrideAccess: true,
    });
    payload.logger.info(`[brand-names] updated the ${key} macro value.`);
    return updated as MacroDoc;
  }

  return existing;
}

const SYSTEM_FIELDS = new Set(['id', 'createdAt', 'updatedAt', '_status', '__v']);
const SKIPPED_COLLECTIONS = new Set([
  'macros',
  'users',
  'form-submissions',
  'form-uploads',
  'search',
]);

/** Apply the same name rules to a stored page version as to its current page. */
function migratePageVersion(
  value: Record<string, unknown>,
  ids: MacroIds,
): Record<string, unknown> {
  const pageSlug = typeof value.slug === 'string' ? value.slug : '';
  if (pageSlug === 'home') {
    const layout = migrateHomeLayout(value.layout);
    const withHero = layout.changed ? { ...value, layout: layout.value } : value;
    return replaceSiteNameReferences(withHero, ids).value as Record<string, unknown>;
  }
  if (pageSlug === 'privacy' || pageSlug === 'terms') {
    const migrated = migratePageBrandNames(value, pageSlug, ids);
    return migrated.changed ? { ...value, ...migrated.data } : value;
  }
  return replaceSiteNameReferences(value, ids).value as Record<string, unknown>;
}

/** Keep old Settings versions from restoring literal or brand-macro names. */
function migrateSettingsVersion(value: Record<string, unknown>): Record<string, unknown> {
  const knownSite = (candidate: unknown) =>
    candidate === undefined ||
    candidate === null ||
    candidate === BRAND_TOKEN ||
    candidate === COMPANY.brand ||
    candidate === COMPANY.seoName ||
    candidate === LEGACY_SITE_NAME ||
    candidate === SITE_NAME_TOKEN;
  const knownLegal = (candidate: unknown) =>
    candidate === undefined ||
    candidate === null ||
    candidate === LEGACY_SITE_NAME ||
    candidate === COMPANY.legal.entity ||
    candidate === COMPANY.brand ||
    candidate === BRAND_TOKEN ||
    candidate === SITE_NAME_TOKEN ||
    candidate === LEGAL_NAME_TOKEN;
  const legal =
    isPlainObject(value.legal) ? { ...(value.legal as Record<string, unknown>) } : null;
  const next: Record<string, unknown> = { ...value };
  let changed = false;

  if (knownSite(value.brand) && value.brand !== SITE_NAME_TOKEN) {
    next.brand = SITE_NAME_TOKEN;
    changed = true;
  }
  if (knownSite(value.seoName) && value.seoName !== SITE_NAME_TOKEN) {
    next.seoName = SITE_NAME_TOKEN;
    changed = true;
  }
  if (legal) {
    if (knownLegal(legal.entity) && legal.entity !== LEGAL_NAME_TOKEN) {
      legal.entity = LEGAL_NAME_TOKEN;
      changed = true;
    }
    if (knownLegal(legal.copyrightHolder) && legal.copyrightHolder !== LEGAL_NAME_TOKEN) {
      legal.copyrightHolder = LEGAL_NAME_TOKEN;
      changed = true;
    }
    if (
      (legal.tradeNameStatement === undefined ||
        legal.tradeNameStatement === LEGACY_TRADE_NAME_STATEMENT ||
        legal.tradeNameStatement === BRAND_TOKEN ||
        legal.tradeNameStatement === SITE_NAME_TOKEN ||
        legal.tradeNameStatement === TOKENIZED_TRADE_NAME_STATEMENT) &&
      legal.tradeNameStatement !== TOKENIZED_TRADE_NAME_STATEMENT
    ) {
      legal.tradeNameStatement = TOKENIZED_TRADE_NAME_STATEMENT;
      changed = true;
    }
    if (changed) next.legal = legal;
  }

  return changed ? next : value;
}

/** Only send fields the reference rewrite actually changed. */
function changedTopLevelFields(
  original: Record<string, unknown>,
  transformed: unknown,
): Record<string, unknown> | null {
  if (!isPlainObject(transformed)) return null;
  const patch: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(original)) {
    if (SYSTEM_FIELDS.has(key)) continue;
    if (transformed[key] !== value) patch[key] = transformed[key];
  }
  return Object.keys(patch).length ? patch : null;
}

/**
 * Read the published view and, when the collection has drafts, the draft
 * view. Payload can return a published read for `draft: true` when no draft
 * exists; the id plus status key keeps that from producing a second write.
 */
async function readCollectionDocuments(
  payload: Payload,
  slug: string,
  options: { where?: Record<string, unknown>; drafts?: boolean } = {},
): Promise<{ docs: Record<string, unknown>[]; complete: boolean }> {
  const docs = new Map<string, Record<string, unknown>>();
  const modes = options.drafts ? [false, true] : [false];
  let complete = true;
  const pageSize = 100;

  for (const draft of modes) {
    let page = 1;
    try {
      while (true) {
        const result = await payload.find({
          collection: slug as CollectionSlug,
          ...(options.where ? { where: options.where as FindWhere } : {}),
          limit: pageSize,
          page,
          depth: 0,
          draft,
          overrideAccess: true,
        });
        for (const doc of result.docs as unknown as Record<string, unknown>[]) {
          docs.set(`${String(doc.id)}:${String(doc._status ?? '')}`, doc);
        }
        if (result.docs.length < pageSize) break;
        page += 1;
      }
    } catch (error) {
      complete = false;
      payload.logger.error(
        `[brand-names] could not read ${slug} (${draft ? 'draft' : 'published'}) for the site-name migration: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
    }
  }

  return { docs: [...docs.values()], complete };
}

/** Update every authored document that still points at the old brand macro. */
async function migrateSiteNameCollections(
  payload: Payload,
  ids: MacroIds,
): Promise<boolean> {
  let complete = true;
  const collections = payload.config?.collections ?? [];
  for (const collection of collections) {
    const slug = String(collection.slug);
    if (SKIPPED_COLLECTIONS.has(slug) || slug.startsWith('payload-')) continue;

    const result = await readCollectionDocuments(payload, slug, {
      drafts: Boolean((collection as { versions?: { drafts?: unknown } }).versions?.drafts),
    });
    if (!result.complete) complete = false;
    const docs = result.docs;

    for (const doc of docs) {
      const transformed = replaceSiteNameReferences(doc, ids);
      if (!transformed.changed) continue;
      const patch = changedTopLevelFields(doc, transformed.value);
      if (!patch) continue;

      try {
        const status = doc._status;
        await payload.update({
          collection: slug as CollectionSlug,
          id: doc.id as string | number,
          data: {
            ...patch,
            ...(status === 'draft' || status === 'published' ? { _status: status } : {}),
          },
          depth: 0,
          overrideAccess: true,
          disableTransaction: true,
        });
      } catch (error) {
        complete = false;
        payload.logger.error(
          `[brand-names] could not update ${slug} ${String(doc.id)} for the site-name migration: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
      }
    }
  }
  return complete;
}

/** Update authored globals (navigation, footer and section pages). */
async function migrateSiteNameGlobals(
  payload: Payload,
  ids: MacroIds,
): Promise<boolean> {
  let complete = true;
  const globals = payload.config?.globals ?? [];
  for (const global of globals) {
    const slug = String(global.slug);
    if (slug === 'settings') continue;

    const modes = (global as { versions?: { drafts?: unknown } }).versions?.drafts
      ? [false, true]
      : [false];
    const seen = new Set<string>();

    for (const draft of modes) {
      let doc: Record<string, unknown> | null;
      try {
        doc = (await payload.findGlobal({
          slug: slug as GlobalSlug,
          depth: 0,
          draft,
          overrideAccess: true,
        })) as unknown as Record<string, unknown> | null;
      } catch (error) {
        complete = false;
        payload.logger.error(
          `[brand-names] could not read ${slug} (${draft ? 'draft' : 'published'}) for the site-name migration: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
        continue;
      }
      if (!doc) continue;

      const key = `${String(doc.id)}:${String(doc._status ?? '')}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const transformed = replaceSiteNameReferences(doc, ids);
      if (!transformed.changed) continue;
      const patch = changedTopLevelFields(doc, transformed.value);
      if (!patch) continue;

      try {
        await payload.updateGlobal({
          slug: slug as GlobalSlug,
          data: {
            ...patch,
            ...(doc._status === 'draft' || doc._status === 'published'
              ? { _status: doc._status }
              : {}),
          } as UpdateGlobalData,
          overrideAccess: true,
        });
      } catch (error) {
        complete = false;
        payload.logger.error(
          `[brand-names] could not update global ${slug} for the site-name migration: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
      }
    }
  }
  return complete;
}

async function migratePage(
  payload: Payload,
  slug: string,
  ids: MacroIds,
): Promise<boolean> {
  const result = await readCollectionDocuments(payload, 'pages', {
    where: { slug: { equals: slug } },
    drafts: true,
  });

  for (const page of result.docs) {
    const patch = migratePageBrandNames(page, slug, ids);
    if (!patch.changed) continue;

    const status = page._status;
    await payload.update({
      collection: 'pages',
      id: page.id as string | number,
      data: {
        ...patch.data,
        ...(status === 'draft' || status === 'published' ? { _status: status } : {}),
      },
      depth: 0,
      overrideAccess: true,
      // The migration is small and idempotent. Avoiding a transaction removes
      // the validation race the macro fields can hit during a bulk content move.
      disableTransaction: true,
    });
    payload.logger.info(`[brand-names] updated the ${slug} page for the legal name.`);
  }
  return result.complete;
}

/**
 * Move existing CMS content to the site-name/legal-name model. Runs after the
 * core startup migrations and before the build prerenders, so generated pages
 * already contain the new names.
 */
export async function synchronizeBrandNames(payload: Payload): Promise<void> {
  // Local build checks can read the deployed database without being allowed to
  // write the migration to it. Production builds never set this escape hatch.
  if (process.env.SKIP_BRAND_NAMES_MIGRATION === '1') return;

  try {
    const site = await ensureMacro(
      payload,
      'site-name',
      'Site name',
      COMPANY.seoName,
      LEGACY_SITE_NAME,
    );
    const legal = await ensureMacro(
      payload,
      'legal-name',
      'Legal name',
      COMPANY.legal.entity,
    );
    // The wordmark's own macro. Created for existing installs too, so the
    // header and footer logo do not wait for a reseed; an edited value is kept.
    await ensureMacro(payload, 'logo-name', 'Logo name', COMPANY.legal.entity);

    // Both names are now required macro blocks in rich text. Writing a token
    // whose macro failed to load would leave raw Handlebars on the page, so
    // leave the existing content untouched and retry on the next boot.
    if (site?.id === undefined || legal?.id === undefined) {
      payload.logger.error(
        '[brand-names] site-name or legal-name macro is unavailable; content migration skipped.',
      );
      return;
    }

    const legacyBrand = await findMacro(payload, 'brand');
    const ids: MacroIds = {
      siteId: String(site.id),
      legalId: String(legal.id),
      ...(legacyBrand?.id !== undefined ? { brandId: String(legacyBrand.id) } : {}),
    };

    const settings = await payload.findGlobal({
      slug: 'settings',
      depth: 0,
      overrideAccess: true,
    });
    const currentLegal =
      settings?.legal && typeof settings.legal === 'object'
        ? (settings.legal as Record<string, unknown>)
        : {};
    const legalValue = (value: unknown) =>
      value === undefined ||
      value === null ||
      value === LEGACY_SITE_NAME ||
      value === COMPANY.legal.entity ||
      value === LEGAL_NAME_TOKEN;
    const currentStatement = currentLegal.tradeNameStatement;
    const legalPatch = {
      ...currentLegal,
      ...(!currentStatement ||
      currentStatement === LEGACY_TRADE_NAME_STATEMENT ||
      currentStatement === TOKENIZED_TRADE_NAME_STATEMENT
        ? { tradeNameStatement: TOKENIZED_TRADE_NAME_STATEMENT }
        : {}),
      ...(legalValue(currentLegal.entity) ? { entity: LEGAL_NAME_TOKEN } : {}),
      ...(legalValue(currentLegal.copyrightHolder)
        ? { copyrightHolder: LEGAL_NAME_TOKEN }
        : {}),
    };
    const settingsPatch: Record<string, unknown> = {};
    if (JSON.stringify(legalPatch) !== JSON.stringify(currentLegal)) {
      settingsPatch.legal = legalPatch;
    }
    if (
      !settings?.brand ||
      settings.brand === LEGACY_SITE_NAME ||
      settings.brand === COMPANY.brand ||
      settings.brand === BRAND_TOKEN
    ) {
      settingsPatch.brand = SITE_NAME_TOKEN;
    }
    if (!settings?.seoName || settings.seoName === COMPANY.seoName) {
      settingsPatch.seoName = SITE_NAME_TOKEN;
    }

    if (Object.keys(settingsPatch).length) {
      await payload.updateGlobal({
        slug: 'settings',
        data: settingsPatch,
        overrideAccess: true,
      });
      payload.logger.info('[brand-names] updated the Settings names.');
    }

    let pagesComplete = true;
    for (const slug of ['home', 'privacy', 'terms']) {
      try {
        if (!(await migratePage(payload, slug, ids))) pagesComplete = false;
      } catch (error) {
        pagesComplete = false;
        // Keep the remaining pages moving and leave the failing page readable
        // until the next boot retries it.
        payload.logger.error(
          `[brand-names] could not update the ${slug} page: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
      }
    }

    // Every authored surface uses the same two names. This also upgrades the
    // remaining rich-text tokens (for example the About page) to macro blocks.
    const collectionsComplete = await migrateSiteNameCollections(payload, ids);
    const globalsComplete = await migrateSiteNameGlobals(payload, ids);
    const versionsComplete = await migrateStoredVersions(payload, {
      skipCollection: (slug) => SKIPPED_COLLECTIONS.has(slug),
      transformVersion: (slug, value) =>
        slug === 'pages'
          ? migratePageVersion(value, ids)
          : (replaceSiteNameReferences(value, ids).value as Record<string, unknown>),
      transformGlobalVersion: (slug, value) =>
        slug === 'settings'
          ? migrateSettingsVersion(value)
          : (replaceSiteNameReferences(value, ids).value as Record<string, unknown>),
    });

    // The old brand macro duplicated the site name. Keep it while any document,
    // page or version rewrite is incomplete; deleting it early can leave a
    // stored revision pointing at a macro that no longer exists. The next boot
    // retries the migration and the delete.
    const migrationComplete =
      pagesComplete && collectionsComplete && globalsComplete && versionsComplete;
    if (legacyBrand?.id !== undefined) {
      if (!migrationComplete) {
        payload.logger.warn(
          '[brand-names] kept the legacy brand macro because the rewrite did not finish; it will retry on the next boot.',
        );
      } else {
        try {
          await payload.delete({
            collection: 'macros',
            id: legacyBrand.id,
            overrideAccess: true,
          });
          payload.logger.info('[brand-names] removed the legacy brand macro.');
        } catch (error) {
          payload.logger.warn(
            `[brand-names] kept the legacy brand macro because it is still in use: ${
              error instanceof Error ? error.message : 'unknown error'
            }`,
          );
        }
      }
    }
  } catch (error) {
    payload.logger.error(
      `[brand-names] migration did not complete: ${
        error instanceof Error ? error.message : 'unknown error'
      }`,
    );
  }
}
