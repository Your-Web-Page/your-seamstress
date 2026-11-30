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
import { seedAllPayloadData } from '@/payload/seed';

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

const payload = await getPayload({ config });

try {
  const existing = await payload.find({
    collection: 'users',
    limit: 1,
    overrideAccess: true,
  });

  const user =
    existing.docs[0] ??
    (await payload.create({
      collection: 'users',
      data: {
        email: 'ci@example.com',
        password: 'ci-not-a-real-password',
        name: 'CI Editor',
      },
      overrideAccess: true,
    }));

  const report = await seedAllPayloadData(payload, String(user.id));
  console.log('Seeded the CI database:', report);
} finally {
  await payload.destroy();
}
