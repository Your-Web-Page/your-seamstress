/**
 * Paginate and rewrite stored Payload versions for the name migration.
 *
 * This module owns the version API and paging. The caller supplies the
 * document policy so the migration rules stay next to the content they apply
 * to, while this boundary stays small enough to reason about and test.
 */
import type { CollectionSlug, GlobalSlug, Payload } from 'payload';

type VersionDocument = {
  id: string | number;
  parent?: string | number;
  createdAt?: string;
  updatedAt?: string;
  latest?: boolean;
  publishedLocale?: string;
  version: Record<string, unknown>;
};

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
type PayloadJsonObject = { [key: string]: JsonValue };

/** Payload's version API accepts JSON; the caller supplies plain migrated data. */
function asPayloadJson(value: unknown): PayloadJsonObject {
  return value as PayloadJsonObject;
}

export type VersionMigrationOptions = {
  /** Return true for a collection whose versions must not be scanned. */
  skipCollection?: (slug: string) => boolean;
  /** Rewrite one collection version. Return the original value when unchanged. */
  transformVersion: (slug: string, value: Record<string, unknown>) => Record<string, unknown>;
  /** Rewrite one global version. Return the original value when unchanged. */
  transformGlobalVersion: (
    slug: string,
    value: Record<string, unknown>,
  ) => Record<string, unknown>;
};

/** Walk every stored collection/global version and persist changed values. */
export async function migrateStoredVersions(
  payload: Payload,
  options: VersionMigrationOptions,
): Promise<boolean> {
  let complete = true;

  for (const collection of payload.config?.collections ?? []) {
    const slug = String(collection.slug);
    if (
      !collection.versions ||
      options.skipCollection?.(slug) ||
      slug.startsWith('payload-')
    ) {
      continue;
    }

    complete = (await migrateCollectionVersions(payload, slug, options.transformVersion)) && complete;
  }

  for (const global of payload.config?.globals ?? []) {
    if (!global.versions) continue;
    complete =
      (await migrateGlobalVersions(payload, String(global.slug), options.transformGlobalVersion)) &&
      complete;
  }

  return complete;
}

async function migrateCollectionVersions(
  payload: Payload,
  slug: string,
  transform: VersionMigrationOptions['transformVersion'],
): Promise<boolean> {
  let page = 1;
  let complete = true;
  while (true) {
    let result;
    try {
      result = await payload.findVersions({
        collection: slug as CollectionSlug,
        depth: 0,
        limit: 100,
        page,
        overrideAccess: true,
      });
    } catch (error) {
      payload.logger.error(
        `[brand-names] could not read ${slug} versions: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
      return false;
    }

    for (const doc of result.docs as unknown as VersionDocument[]) {
      const original = doc.version;
      const next = transform(slug, original);
      if (next === original) continue;

      try {
        await payload.db.updateVersion({
          collection: slug as CollectionSlug,
          id: doc.id,
          versionData: {
            createdAt: doc.createdAt,
            latest: doc.latest,
            parent: doc.parent,
            ...(doc.publishedLocale ? { publishedLocale: doc.publishedLocale } : {}),
            updatedAt: doc.updatedAt,
            version: asPayloadJson(next),
          },
        });
      } catch (error) {
        complete = false;
        payload.logger.error(
          `[brand-names] could not update ${slug} version ${String(doc.id)}: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
      }
    }

    if (result.docs.length < 100) return complete;
    page += 1;
  }
}

async function migrateGlobalVersions(
  payload: Payload,
  slug: string,
  transform: VersionMigrationOptions['transformGlobalVersion'],
): Promise<boolean> {
  let page = 1;
  let complete = true;
  while (true) {
    let result;
    try {
      result = await payload.findGlobalVersions({
        slug: slug as GlobalSlug,
        depth: 0,
        limit: 100,
        page,
        overrideAccess: true,
      });
    } catch (error) {
      payload.logger.error(
        `[brand-names] could not read ${slug} versions: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
      return false;
    }

    for (const doc of result.docs as unknown as VersionDocument[]) {
      const original = doc.version;
      const next = transform(slug, original);
      if (next === original) continue;

      try {
        await payload.db.updateGlobalVersion({
          global: slug as GlobalSlug,
          id: doc.id,
          versionData: {
            createdAt: doc.createdAt,
            latest: doc.latest,
            parent: doc.parent,
            ...(doc.publishedLocale ? { publishedLocale: doc.publishedLocale } : {}),
            updatedAt: doc.updatedAt,
            version: asPayloadJson(next),
          },
        });
      } catch (error) {
        complete = false;
        payload.logger.error(
          `[brand-names] could not update ${slug} version ${String(doc.id)}: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
      }
    }

    if (result.docs.length < 100) return complete;
    page += 1;
  }
}
