/**
 * Seed a disposable CI database so the production build and the running
 * container have real content to prerender and serve.
 *
 * Usage (CI or a local throwaway database):
 *   DATABASE_URI=mongodb://127.0.0.1:27017/site_ci pnpm exec tsx scripts/seed-ci.ts
 */
import { getPayload } from 'payload';
import config from '@payload-config';
import { seedAllPayloadData } from '@/payload/seed';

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
