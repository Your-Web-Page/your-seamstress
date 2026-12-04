import assert from 'node:assert/strict';
import test from 'node:test';
import {
  migrateHomeLayout,
  migratePageBrandNames,
  replaceBrandWithLegal,
  replaceSiteNameReferences,
  synchronizeBrandNames,
} from '@/content/seed/brand-names';

const LEGAL = '{{macros-legal-name}}';
const SITE = '{{macros-site-name}}';
const BRAND = '{{macros-brand}}';

type VersionUpdate = {
  parent?: string | number;
  createdAt?: string;
  updatedAt?: string;
  latest?: boolean;
  version: Record<string, unknown>;
};

test('the home hero moves to the legal name without touching other copy', () => {
  const layout = [
    { blockType: 'hero', title: BRAND, eyebrow: 'Charlottetown' },
    { blockType: 'content', title: BRAND },
  ];
  const migrated = migrateHomeLayout(layout);

  assert.equal(migrated.changed, true);
  assert.equal((migrated.value as any[])[0].title, LEGAL);
  assert.equal((migrated.value as any[])[0].eyebrow, 'Charlottetown');
  assert.equal((migrated.value as any[])[1].title, BRAND);
  assert.equal(layout[0].title, BRAND, 'the source layout must not be mutated');
});

test('the home hero also moves an older site-name token to the legal name', () => {
  const layout = [
    { blockType: 'hero', title: SITE },
    { blockType: 'hero', title: 'Your Seamstress and Embroidery' },
    { blockType: 'hero', title: `${BRAND} n more` },
    { blockType: 'content', title: SITE },
  ];
  const migrated = migrateHomeLayout(layout);

  assert.equal(migrated.changed, true);
  assert.equal((migrated.value as any[])[0].title, LEGAL);
  assert.equal((migrated.value as any[])[1].title, LEGAL);
  assert.equal((migrated.value as any[])[2].title, `${LEGAL} n more`);
  assert.equal((migrated.value as any[])[3].title, SITE);
});

test('a site-name block in legal copy becomes a legal-name block', () => {
  const page = {
    layout: [
      {
        blockType: 'content',
        content: {
          root: {
            children: [
              {
                type: 'paragraph',
                children: [
                  { type: 'text', text: 'Operated by ' },
                  {
                    type: 'inlineBlock',
                    fields: { blockType: 'macro', macro: 'site-id' },
                  },
                ],
              },
            ],
          },
        },
      },
    ],
  };

  const migrated = migratePageBrandNames(page, 'privacy', {
    siteId: 'site-id',
    legalId: 'legal-id',
  });
  const layout = (migrated.data as { layout: any[] }).layout;
  const block = layout[0]!.content.root.children[0].children[1];

  assert.equal(migrated.changed, true);
  assert.equal(block.fields.macro, 'legal-id');
  const originalBlock = (page.layout[0] as any).content.root.children[0].children[1];
  assert.equal(originalBlock.fields.macro, 'site-id');
});

test('legal pages use the legal name in copy, SEO and macro blocks', () => {
  const page = {
    layout: [
      {
        blockType: 'hero',
        lead: `How information is handled at ${SITE}.`,
      },
      {
        blockType: 'content',
        content: {
          root: {
            children: [
              { type: 'text', text: `Operated by ${BRAND}.` },
              {
                type: 'inlineBlock',
                fields: { blockType: 'macro', macro: 'brand-id' },
              },
              {
                type: 'inlineBlock',
                fields: { blockType: 'macro', macro: 'phone-id' },
              },
            ],
          },
        },
      },
    ],
    meta: {
      title: `Privacy Policy | ${SITE} in Charlottetown, PEI`,
      description: `Learn how ${SITE} handles personal information.`,
    },
  };

  const migrated = migratePageBrandNames(page, 'privacy', {
    brandId: 'brand-id',
    legalId: 'legal-id',
  });
  const data = migrated.data as any;

  assert.equal(migrated.changed, true);
  assert.equal(data.layout[0].lead, `How information is handled at ${LEGAL}.`);

  // Rich text must store the legal name as a macro block, not a token string
  // inside a text node. The surrounding text is kept as separate text nodes.
  const children = data.layout[1].content.root.children;
  assert.equal(children[0].text, 'Operated by ');
  assert.equal(children[1].type, 'inlineBlock');
  assert.equal(children[1].fields.blockType, 'macro');
  assert.equal(children[1].fields.macro, 'legal-id');
  assert.equal(children[2].text, '.');
  assert.equal(children[3].fields.macro, 'legal-id');
  assert.equal(children[4].fields.macro, 'phone-id');
  assert.equal(data.meta.title, 'Privacy Policy');
  assert.equal(data.meta.description, `Learn how ${LEGAL} handles personal information.`);
  assert.equal(page.meta.title, `Privacy Policy | ${SITE} in Charlottetown, PEI`, 'the source must not be mutated');
});

test('a second legal-page migration is a no-op', () => {
  const page = {
    layout: [{ blockType: 'hero', lead: `Handled at ${LEGAL}.` }],
    meta: { title: `Privacy Policy | ${LEGAL}` },
  };

  assert.deepEqual(migratePageBrandNames(page, 'privacy', {}), {
    data: {},
    changed: false,
  });
  assert.equal(replaceBrandWithLegal(page).changed, false);
});

test('site-name tokens become macro blocks in rich text and consolidate the old brand key', () => {
  const value = {
    root: {
      children: [
        {
          type: 'paragraph',
          children: [
            { type: 'text', text: `Opened as ${BRAND} in 2025.` },
          ],
        },
        {
          type: 'inlineBlock',
          fields: { blockType: 'macro', macro: 'brand-id' },
        },
      ],
    },
  };

  const migrated = replaceSiteNameReferences(value, {
    brandId: 'brand-id',
    siteId: 'site-id',
  });
  const children = (migrated.value as any).root.children;

  assert.equal(migrated.changed, true);
  assert.equal(children[0].children[0].text, 'Opened as ');
  assert.equal(children[0].children[1].fields.macro, 'site-id');
  assert.equal(children[0].children[2].text, ' in 2025.');
  assert.equal(children[1].fields.macro, 'site-id');
  assert.equal(JSON.stringify(migrated.value).includes('{{macros-brand}}'), false);
});

test('only home, privacy and terms are migrated', () => {
  const page = { layout: [{ blockType: 'hero', title: BRAND }] };
  assert.deepEqual(migratePageBrandNames(page, 'about'), { data: {}, changed: false });
});

test('the startup migration retries failed version and collection reads and updates existing content once', async () => {
  const state: any = {
    macros: [
      { id: 'brand-id', key: 'brand', title: 'Brand', value: 'Your Seamstress' },
      { id: 'site-id', key: 'site-name', title: 'Site name', value: 'Your Seamstress and Embroidery' },
    ],
    settings: {
      brand: '{{macros-brand}}',
      seoName: 'Your Seamstress and Embroidery',
      legal: {
        entity: 'Your Seamstress',
        tradeNameStatement: 'Tailoring and custom embroidery in Charlottetown, PEI.',
        copyrightHolder: 'Your Seamstress',
      },
    },
    pages: [
      {
        id: 'home-id',
        slug: 'home',
        _status: 'published',
        layout: [{ blockType: 'hero', title: BRAND }],
        meta: { title: `Home | ${SITE}` },
      },
      {
        id: 'privacy-id',
        slug: 'privacy',
        _status: 'published',
        layout: [{ blockType: 'hero', lead: `Handled at ${SITE}.` }],
        meta: { title: `Privacy Policy | ${SITE} in Charlottetown, PEI` },
      },
      {
        id: 'terms-id',
        slug: 'terms',
        _status: 'published',
        layout: [{ blockType: 'hero', lead: `Provided by ${BRAND}.` }],
        meta: { title: `Terms | ${SITE}` },
      },
      ...Array.from({ length: 101 }, (_, index) => ({
        id: `bulk-page-${index}`,
        slug: `bulk-${index}`,
        _status: 'published',
        layout: [],
      })),
    ],
    pageVersions: [
      ...Array.from({ length: 100 }, (_, index) => ({
        id: `plain-version-${index}`,
        parent: `plain-page-${index}`,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        latest: false,
        version: { slug: `page-${index}`, title: `Page ${index}` },
      })),
      {
        id: 'home-version',
        parent: 'home-id',
        createdAt: '2026-01-02T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
        latest: true,
        version: { slug: 'home', layout: [{ blockType: 'hero', title: BRAND }] },
      },
    ],
    settingsVersions: [
      {
        id: 'settings-version',
        createdAt: '2026-01-03T00:00:00.000Z',
        updatedAt: '2026-01-03T00:00:00.000Z',
        latest: true,
        version: {
          brand: BRAND,
          seoName: 'Your Seamstress and Embroidery',
          legal: {
            entity: 'Your Seamstress',
            tradeNameStatement: 'Tailoring and custom embroidery in Charlottetown, PEI.',
            copyrightHolder: 'Your Seamstress',
          },
        },
      },
    ],
    writes: 0,
    versionWrites: 0,
    versionUpdates: [] as VersionUpdate[],
    failVersions: false,
    failCollectionPage: false,
  };

  const page = (offset: number, limit: number) =>
    state.pageVersions.slice(offset, offset + limit);

  const payload: any = {
    config: {
      collections: [
        { slug: 'pages', versions: { drafts: true } },
        { slug: 'macros' },
      ],
      globals: [{ slug: 'settings', versions: { drafts: true } }],
    },
    logger: { info: () => {}, warn: () => {}, error: () => {} },
    find: async ({ collection, where, page = 1, limit = 100 }: any) => {
      if (collection === 'macros') {
        return {
          docs: state.macros.filter((macro: any) => macro.key === where.key.equals),
        };
      }

      const filtered = state.pages.filter(
        (page: any) => !where?.slug || page.slug === where.slug.equals,
      );
      if (state.failCollectionPage && page === 2) {
        throw new Error('collection page read failed');
      }
      return { docs: filtered.slice((page - 1) * limit, page * limit) };
    },
    delete: async ({ id }: any) => {
      state.writes += 1;
      const index = state.macros.findIndex((macro: any) => String(macro.id) === String(id));
      if (index >= 0) state.macros.splice(index, 1);
      return {};
    },
    findGlobal: async () => state.settings,
    create: async ({ data }: any) => {
      const doc = { id: 'legal-id', ...data };
      state.macros.push(doc);
      state.writes += 1;
      return doc;
    },
    update: async ({ collection, id, data }: any) => {
      state.writes += 1;
      const list = collection === 'macros' ? state.macros : state.pages;
      const doc = list.find((entry: any) => String(entry.id) === String(id));
      Object.assign(doc, data);
      return doc;
    },
    updateGlobal: async ({ data }: any) => {
      state.writes += 1;
      state.settings = { ...state.settings, ...data };
      return state.settings;
    },
    findVersions: async (args: { page?: number; limit?: number }) => {
      if (state.failVersions) throw new Error('version read failed');
      const pageNumber = args.page ?? 1;
      const limit = args.limit ?? 100;
      return { docs: page((pageNumber - 1) * limit, limit) };
    },
    findGlobalVersions: async (args: { page?: number; limit?: number }) => {
      const pageNumber = args.page ?? 1;
      const limit = args.limit ?? 100;
      return {
        docs: state.settingsVersions.slice((pageNumber - 1) * limit, pageNumber * limit),
      };
    },
    db: {
      updateVersion: async ({ id, versionData }: { id: string; versionData: VersionUpdate }) => {
        state.versionWrites += 1;
        state.versionUpdates.push(versionData);
        const version = state.pageVersions.find((entry: { id: string }) => entry.id === id);
        Object.assign(version, versionData);
        return version;
      },
      updateGlobalVersion: async ({
        id,
        versionData,
      }: {
        id: string;
        versionData: VersionUpdate;
      }) => {
        state.versionWrites += 1;
        state.versionUpdates.push(versionData);
        const version = state.settingsVersions.find((entry: { id: string }) => entry.id === id);
        Object.assign(version, versionData);
        return version;
      },
    },
  };

  const previous = process.env.SKIP_BRAND_NAMES_MIGRATION;
  delete process.env.SKIP_BRAND_NAMES_MIGRATION;
  try {
    state.failVersions = true;
    await synchronizeBrandNames(payload);
    assert.ok(
      state.macros.some((macro: any) => macro.key === 'brand'),
      'a failed version pass must keep the legacy macro',
    );
    assert.equal(
      state.pageVersions.find((version: { id: string }) => version.id === 'home-version')
        .version.layout[0].title,
      BRAND,
      'a failed page-version read must not rewrite page versions',
    );

    state.failVersions = false;
    state.failCollectionPage = true;
    await synchronizeBrandNames(payload);
    assert.ok(
      state.macros.some((macro: any) => macro.key === 'brand'),
      'a failed collection page must keep the legacy macro',
    );

    state.failCollectionPage = false;
    await synchronizeBrandNames(payload);
  } finally {
    if (previous === undefined) delete process.env.SKIP_BRAND_NAMES_MIGRATION;
    else process.env.SKIP_BRAND_NAMES_MIGRATION = previous;
  }

  assert.equal(state.macros.find((macro: any) => macro.key === 'brand'), undefined);
  assert.equal(state.macros.find((macro: any) => macro.key === 'site-name').value, 'Your Seamstress and Embroidery');
  assert.equal(state.macros.find((macro: any) => macro.key === 'legal-name').value, 'Your Seamstress');
  assert.equal(
    state.macros.find((macro: any) => macro.key === 'logo-name').value,
    'Your Seamstress',
    'the migration must create the logo-name macro for existing installs',
  );
  assert.equal(state.settings.brand, SITE);
  assert.equal(state.settings.seoName, SITE);
  assert.equal(state.settings.legal.entity, LEGAL);
  assert.equal(state.settings.legal.copyrightHolder, LEGAL);
  assert.equal(state.settings.legal.tradeNameStatement, `${SITE} is a trade name of ${LEGAL}.`);
  assert.equal(state.pages.find((page: any) => page.slug === 'home').layout[0].title, LEGAL);
  assert.equal(state.pages.find((page: any) => page.slug === 'privacy').meta.title, 'Privacy Policy');
  assert.equal(state.pages.find((page: any) => page.slug === 'terms').layout[0].lead, `Provided by ${LEGAL}.`);
  assert.equal(state.versionWrites, 2);
  assert.equal(
    state.pageVersions.find((version: { id: string }) => version.id === 'home-version').version.layout[0].title,
    LEGAL,
  );
  assert.equal(state.settingsVersions[0].version.brand, SITE);
  assert.equal(state.settingsVersions[0].version.legal.entity, LEGAL);
  assert.equal(
    state.settingsVersions[0].version.legal.tradeNameStatement,
    `${SITE} is a trade name of ${LEGAL}.`,
  );
  const homeVersionUpdate = state.versionUpdates.find(
    (update: VersionUpdate) => String(update.parent) === 'home-id',
  );
  assert.equal(homeVersionUpdate?.parent, 'home-id');
  assert.equal(homeVersionUpdate?.createdAt, '2026-01-02T00:00:00.000Z');

  const writesAfterFirstRun = state.writes;
  const versionWritesAfterFirstRun = state.versionWrites;
  await synchronizeBrandNames(payload);
  assert.equal(state.writes, writesAfterFirstRun, 'a second run must not write again');
  assert.equal(
    state.versionWrites,
    versionWritesAfterFirstRun,
    'a second run must not rewrite versions',
  );
});
