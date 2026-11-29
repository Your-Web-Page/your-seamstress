import { existsSync } from 'node:fs';
import { getPayload } from 'payload';
import { toSlug } from '../src/payload/fields/slug';
import { PROJECT_TYPES } from '../src/seed/projects';

for (const file of ['.env.local', '.env']) {
  if (existsSync(file)) process.loadEnvFile(file);
}
const config = (await import('../src/payload.config')).default;

/**
 * Older projects stored their type as a plain title ("Tailoring"), before the
 * project-types collection existed. Payload now expects a relationship id, so
 * those projects show no type and cannot be edited until they are converted.
 *
 * This backfill is non-destructive: it only creates missing project-type rows
 * and replaces legacy title values with the matching relationship id.
 *
 *   pnpm backfill:project-types          # dry run
 *   pnpm backfill:project-types --apply  # write the changes
 *
 * `pnpm build` runs this with --apply before Next.js prerenders, so a legacy
 * title cannot break a production build that reads the relationship.
 */
const apply = process.argv.includes('--apply');
const payload = await getPayload({ config });

const OBJECT_ID = /^[a-f\d]{24}$/i;

function uniqueSlug(title: string, usedSlugs: Set<string>): string {
  const base = toSlug(title) || 'type';
  let slug = base;
  let suffix = 2;
  while (usedSlugs.has(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  usedSlugs.add(slug);
  return slug;
}

try {
  const [typeResult, projectResult] = await Promise.all([
    payload.find({
      collection: 'project-types',
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'projects',
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: true,
    }),
  ]);

  const types = typeResult.docs as unknown as Record<string, unknown>[];
  const projects = projectResult.docs as unknown as Record<string, unknown>[];
  const typeIds = new Set(types.map((type) => String(type.id)));
  const typeByTitle = new Map(
    types.map((type) => [String(type.title ?? '').trim().toLowerCase(), type]),
  );
  const usedSlugs = new Set(types.map((type) => String(type.slug ?? '')));
  let nextSortOrder =
    Math.max(0, ...types.map((type) => Number(type.sortOrder) || 0)) + 1;

  const legacy = projects.filter((project) => {
    const value = project.type;
    if (typeof value !== 'string' || !value.trim()) return false;
    if (typeIds.has(value)) return false;
    // A 24-character hex string is already an id, not a legacy title.
    return !OBJECT_ID.test(value);
  });

  const legacyTitles = Array.from(
    new Set([
      ...PROJECT_TYPES.filter((title) =>
        legacy.some((project) => String(project.type).trim() === title),
      ),
      ...legacy.map((project) => String(project.type).trim()),
    ]),
  );
  // An empty taxonomy collection started from the old seed should get the
  // standard types too, not just the ones already used by a project.
  const titlesToEnsure = Array.from(
    new Set([...(types.length === 0 ? PROJECT_TYPES : []), ...legacyTitles]),
  );

  if (!legacy.length) {
    console.log('No legacy project-type titles found. Nothing to backfill.');
  } else {
    console.log(
      `${legacy.length} project(s) still store a title instead of a project type id:`,
    );
    for (const title of titlesToEnsure) {
      const count = legacy.filter((project) => String(project.type).trim() === title).length;
      const detail = count
        ? `${count} project${count === 1 ? '' : 's'}`
        : 'no projects yet';
      console.log(`- ${title} (${detail})`);
    }

    if (!apply) {
      console.log('\nDry run: rerun with --apply to create the missing types and relink these projects.');
    } else {
      const idsByTitle = new Map<string, string>();
      for (const type of types) {
        idsByTitle.set(String(type.title ?? '').trim().toLowerCase(), String(type.id));
      }

      let created = 0;
      for (const title of titlesToEnsure) {
        const key = title.toLowerCase();
        const existing = typeByTitle.get(key);
        if (existing) {
          idsByTitle.set(key, String(existing.id));
          continue;
        }

        const doc = await payload.create({
          collection: 'project-types',
          data: {
            title,
            slug: uniqueSlug(title, usedSlugs),
            sortOrder: nextSortOrder,
          },
          overrideAccess: true,
        });
        idsByTitle.set(key, String(doc.id));
        nextSortOrder += 1;
        created += 1;
      }

      let updated = 0;
      for (const project of legacy) {
        const title = String(project.type).trim();
        const typeId = idsByTitle.get(title.toLowerCase());
        if (!typeId) continue;

        await payload.update({
          collection: 'projects',
          id: String(project.id),
          data: {
            type: typeId,
            ...(project._status === 'draft' || project._status === 'published'
              ? { _status: project._status }
              : {}),
          },
          depth: 0,
          overrideAccess: true,
        });
        updated += 1;
      }

      console.log(`\nCreated ${created} project type(s) and relinked ${updated} project(s).`);
    }
  }
} finally {
  await payload.destroy();
}
