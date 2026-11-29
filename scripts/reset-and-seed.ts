/**
 * One-time content reset for a reseed deployment.
 *
 * Clears seeded content and redirects, then rebuilds the site from the seed
 * data. Media, users, subscribers and form uploads are deliberately kept.
 * Remove this script and the `prebuild` hook after the reseed deployment.
 */
import { getPayload } from 'payload';
import config from '../src/payload.config';
import { seedAllPayloadData } from '../src/payload/seed';
import { wipeSearchIndex, wipeSeedCollections } from '../src/payload/seed/lib/wipe';

/** The seed needs an author; use the existing admin account instead of deleting users. */
async function findAuthorId(payload: Awaited<ReturnType<typeof getPayload>>): Promise<string> {
  const users = await payload.find({
    collection: 'users',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const author = users.docs[0];
  if (!author) {
    throw new Error(
      'Cannot reseed: no admin user exists. Create an admin user first, then run the reseed again.',
    );
  }
  return String(author.id);
}

/** Redirects describe the old content, so remove them before reseeding. */
async function wipeRedirects(payload: Awaited<ReturnType<typeof getPayload>>): Promise<void> {
  const existing = await payload.find({
    collection: 'redirects',
    limit: 1000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  for (const redirect of existing.docs) {
    await payload.delete({ collection: 'redirects', id: redirect.id, overrideAccess: true });
  }
}

async function main(): Promise<void> {
  const payload = await getPayload({ config });

  try {
    const authorId = await findAuthorId(payload);

    // wipeSeedCollections intentionally excludes media, users, subscribers and
    // form uploads. Keep it that way: uploaded files must survive the reset.
    await wipeSeedCollections(payload);
    await wipeRedirects(payload);
    await wipeSearchIndex(payload);

    const report = await seedAllPayloadData(payload, authorId);
    console.log(`Database reset and reseeded: ${report.pages} pages, ${report.posts} posts.`);
  } finally {
    await payload.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});