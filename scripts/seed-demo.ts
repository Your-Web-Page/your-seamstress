/**
 * Seed (or refresh) the disposable database used by the schema-override demo.
 *
 * It writes plain strings into the fields `overrides.ts` turns into text and
 * textareas, so it must run with the overrides enabled:
 *
 *   DEMO_OVERRIDES=1 DEMO_OVERRIDES_DATABASE=payload_override_demo \
 *     DATABASE_URI=<disposable uri> pnpm exec tsx scripts/seed-demo.ts
 *
 * The database name must contain demo, ci or test; any other target is refused
 * before the script writes anything.
 */
export {};

// Environment variables come from `node --env-file=.env` plus the demo values
// passed on the command line; do not reload .env here or it could overwrite
// the disposable DATABASE_URI with the real one.
const { default: config } = await import('@payload-config');
const { getPayload } = await import('payload');
const { assertDemoDatabase, demoOverridesEnabled } = await import('../src/payload/overrides');

if (!demoOverridesEnabled) {
  throw new Error(
    'Refusing to seed: run with DEMO_OVERRIDES=1 so the overridden field types accept plain strings.',
  );
}

assertDemoDatabase(process.env.DATABASE_URI ?? '');

const email = process.env.DEMO_EDITOR_EMAIL ?? 'demo@example.com';
const password = process.env.DEMO_EDITOR_PASSWORD ?? 'demo-pass-1234';

const lookbookPieces = [
  {
    title: 'Bridal toile — first fitting',
    stitchedFor: 'A Charlottetown bride',
    caption: 'Site-owned collection created outside core.',
  },
  {
    title: 'Wildflower linen dress',
    stitchedFor: 'Summer wardrobe',
    featured: true,
  },
];

/** The generated Payload types predate this site-owned collection. */
type DemoPayload = {
  create: (args: Record<string, unknown>) => Promise<unknown>;
  update: (args: Record<string, unknown>) => Promise<unknown>;
  find: (args: Record<string, unknown>) => Promise<{ docs: Array<{ id: string | number }> }>;
  updateGlobal: (args: Record<string, unknown>) => Promise<unknown>;
  destroy: () => Promise<void>;
};

const payload = (await getPayload({ config })) as unknown as DemoPayload;

try {
  const existingUsers = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  });
  const found = existingUsers.docs[0];
  if (found) {
    await payload.update({
      collection: 'users',
      id: found.id,
      data: { password, name: 'Demo Editor' },
      overrideAccess: true,
    });
  } else {
    await payload.create({
      collection: 'users',
      data: { email, password, name: 'Demo Editor' },
      overrideAccess: true,
    });
  }

  for (const piece of lookbookPieces) {
    const existing = await payload.find({
      collection: 'lookbook',
      where: { title: { equals: piece.title } },
      limit: 1,
      overrideAccess: true,
    });
    if (!existing.docs.length) {
      await payload.create({ collection: 'lookbook', data: piece, overrideAccess: true });
    }
  }

  // `label`, `dropdownEyebrow` and `challenge` are strings here on purpose:
  // the demo overrides make those fields accept plain text, not Lexical JSON.
  await payload.updateGlobal({
    slug: 'navigation',
    data: {
      _status: 'published',
      items: [
        {
          link: { type: 'section', section: 'services', label: 'Our Services' },
          dropdownEnabled: true,
          dropdownEyebrow: 'Services',
          dropdownHeading: 'Tailoring and embroidery, made to measure.',
          dropdownCtaLabel: 'Explore all services',
        },
      ],
    },
    overrideAccess: true,
  });

  console.log('Seeded the demo database:', {
    editor: email,
    lookbookPieces: lookbookPieces.length,
    navigation: 'published with a plain-text label',
  });
} finally {
  await payload.destroy();
}
