import { lexicalToPlainText, lexicalValue } from '@/lib/lexical/text';
import { type MediaAsset, type ThreadEntry, type Project, type ProjectType, type Service } from './types';

function textRows(rows: unknown): string[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) =>
      typeof row === 'object' && row !== null && 'text' in row
        ? lexicalToPlainText((row as { text: unknown }).text)
        : '',
    )
    .filter(Boolean);
}

function tagRows(rows: unknown): string[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) =>
      typeof row === 'object' && row !== null && 'tag' in row
        ? String((row as { tag: unknown }).tag)
        : '',
    )
    .filter(Boolean);
}

function metaFields(
  value: unknown,
): { title?: string | null; description?: string | null; image?: MediaAsset | null } | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const meta = value as Record<string, unknown>;
  const image = mediaAsset(meta.image);
  return {
    title: typeof meta.title === 'string' ? meta.title : undefined,
    description: typeof meta.description === 'string' ? meta.description : undefined,
    ...(image ? { image } : {}),
  };
}

function mediaAsset(value: unknown): MediaAsset | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const media = value as Record<string, unknown>;
  if (typeof media.url !== 'string' || !media.url) return null;
  const rawSizes = media.sizes;
  const sizes: NonNullable<MediaAsset['sizes']> = {};

  if (typeof rawSizes === 'object' && rawSizes !== null && !Array.isArray(rawSizes)) {
    const sizeRecords = rawSizes as Record<string, unknown>;
    for (const size of ['square', 'large', 'og'] as const) {
      const variant = sizeRecords[size];
      if (typeof variant !== 'object' || variant === null || Array.isArray(variant)) continue;
      const fields = variant as Record<string, unknown>;
      sizes[size] = {
        ...(typeof fields.url === 'string' ? { url: fields.url } : {}),
        ...(typeof fields.width === 'number' ? { width: fields.width } : {}),
        ...(typeof fields.height === 'number' ? { height: fields.height } : {}),
      };
    }
  }

  return {
    url: media.url,
    alt: typeof media.alt === 'string' ? media.alt : '',
    ...(Object.keys(sizes).length ? { sizes } : {}),
  };
}

export function toService(value: unknown): Service {
  const doc = value as Record<string, unknown>;
  return {
    id: String(doc.id),
    slug: String(doc.slug),
    title: String(doc.title),
    image: mediaAsset(doc.image),
    short: lexicalToPlainText(doc.short),
    metaDescription: String(doc.metaDescription),
    intro: lexicalToPlainText(doc.intro),
    introContent: lexicalValue(doc.intro),
    overview: textRows(doc.overview),
    included: textRows(doc.included),
    forWho: textRows(doc.forWho),
    steps: Array.isArray(doc.steps)
      ? doc.steps.map((row) => {
          const step = row as { title?: unknown; description?: unknown };
          return {
            title: lexicalToPlainText(step.title),
            description: lexicalToPlainText(step.description),
          };
        })
      : [],
    content: doc.content ?? null,
    meta: metaFields(doc.meta),
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : undefined,
  };
}

export function toProject(value: unknown): Project {
  const doc = value as Record<string, unknown>;
  return {
    id: String(doc.id),
    slug: String(doc.slug),
    title: String(doc.title),
    type: String(doc.type) as ProjectType,
    tags: tagRows(doc.tags),
    image: mediaAsset(doc.image),
    role: lexicalToPlainText(doc.role),
    summary: lexicalToPlainText(doc.summary),
    summaryContent: lexicalValue(doc.summary),
    challenge: lexicalToPlainText(doc.challenge),
    challengeContent: lexicalValue(doc.challenge),
    approach: lexicalToPlainText(doc.approach),
    approachContent: lexicalValue(doc.approach),
    outcomes: textRows(doc.outcomes),
    meta: metaFields(doc.meta),
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : undefined,
  };
}

/** Category is a relationship now: read its populated title, or a plain string
 * left over from the old select field. */
export function categoryTitle(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const title = (value as { title?: unknown }).title;
    if (typeof title === 'string') return title;
  }
  return '';
}

export function toThread(value: unknown): ThreadEntry {
  const doc = value as Record<string, unknown>;
  const author =
    typeof doc.author === 'object' && doc.author !== null && !Array.isArray(doc.author)
      ? (doc.author as Record<string, unknown>)
      : undefined;
  const authorName = typeof author?.name === 'string' ? author.name.trim() : '';

  return {
    id: String(doc.id),
    slug: String(doc.slug),
    title: String(doc.title),
    ...(authorName ? { author: { name: authorName } } : {}),
    image: mediaAsset(doc.image),
    excerpt: lexicalToPlainText(doc.excerpt),
    category: categoryTitle(doc.category),
    tags: tagRows(doc.tags),
    publishDate: String(doc.publishDate),
    isoDate: String(doc.isoDate),
    readTime: Number(doc.readTime),
    content: doc.content,
    meta: metaFields(doc.meta),
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : undefined,
  };
}
