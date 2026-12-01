/**
 * Seed a disposable CI database so the production build and the running
 * container have real content to prerender and serve.
 *
 * Usage (CI or a local throwaway database):
 *   CI_SEED=1 CI_SEED_DATABASE=site_ci \
 *     DATABASE_URI=mongodb://127.0.0.1:27017/site_ci \
 *     pnpm exec tsx scripts/seed-ci.ts
 */
import { getPayload } from 'payload';
import config from '@payload-config';
import { withCmsCacheInvalidationSuppressed } from '@your-web-page/yourweb-core/cache';
import {
  findSeedCountMismatches,
  seedAllPayloadData,
  verifySeedPack,
} from '@your-web-page/yourweb-core/payload/seed';
import { seamstressSeedPack } from '../src/content/seed';

if (process.env.CI_SEED !== '1') {
  throw new Error('Refusing to seed: set CI_SEED=1 to confirm a disposable database.');
}

const databaseURI = process.env.DATABASE_URI ?? '';
const target = /^mongodb:\/\/(?:[^@/]+@)?(127\.0\.0\.1|localhost|host\.docker\.internal)(?::\d+)?\/([^?/]+)(?:\?.*)?$/.exec(
  databaseURI,
);
if (!target) {
  throw new Error('Refusing to seed: DATABASE_URI must point at a local or CI database.');
}
if (!process.env.CI_SEED_DATABASE || target[2] !== process.env.CI_SEED_DATABASE) {
  throw new Error(
    'Refusing to seed: set CI_SEED_DATABASE to the database name to confirm it is disposable.',
  );
}

const email = process.env.CI_EDITOR_EMAIL;
const password = process.env.CI_EDITOR_PASSWORD;
if (!email || !password) {
  throw new Error('Refusing to seed: set CI_EDITOR_EMAIL and CI_EDITOR_PASSWORD.');
}

const payload = await getPayload({ config });

try {
  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  });

  const found = existing.docs[0];
  const user = found
    ? await payload.update({
        collection: 'users',
        id: found.id,
        data: { password, name: 'CI Editor' },
        overrideAccess: true,
      })
    : await payload.create({
        collection: 'users',
        data: { email, password, name: 'CI Editor' },
        overrideAccess: true,
      });

  // Seeding runs without a Next.js request or server, so cache hooks cannot
  // refresh anything; suppress them instead of logging a warning per record.
  const report = await withCmsCacheInvalidationSuppressed(() =>
    seedAllPayloadData(payload, String(user.id), seamstressSeedPack),
  );

  // A partial seed must fail CI, not merely print a smaller report. Check both
  // what the seeder returned and what actually landed in the database.
  const reportMismatches = findSeedCountMismatches(report, seamstressSeedPack.totals);
  if (reportMismatches.length > 0) {
    throw new Error(`Seed report did not match totals: ${reportMismatches.join('; ')}`);
  }

  const { status, mismatches } = await verifySeedPack(payload, seamstressSeedPack);
  if (mismatches.length > 0) {
    throw new Error(`Seeded database did not match totals: ${mismatches.join('; ')}`);
  }

  console.log('Seeded the CI database:', report);
  console.log('Verified seeded content:', status.counts);
} finally {
  await payload.destroy();
}
