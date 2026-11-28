import type { Payload } from 'payload';
import type { Faq as FaqDoc, Project as ProjectDoc, Service as ServiceDoc } from '@/payload-types';
import { FAQ_GROUPS } from '@/data/faqs';
import { THREAD_CATEGORIES, THREADS } from '@/data/threads';
import { toSlug } from '@/payload/fields/slug';
import { PROJECTS } from '@/data/projects';
import { SERVICES } from '@/data/services';
import { TESTIMONIALS, TESTIMONIAL_SOURCES } from '@/data/testimonials';
import type { MacroMap } from '@/lib/macros';
import { sectionsToLexical, textToLexical } from './lexical';

export async function seedServices(payload: Payload, macros?: MacroMap): Promise<number> {
  for (const [index, service] of SERVICES.entries()) {
    await payload.create({
      collection: 'services',
      data: {
        slug: service.slug,
        sortOrder: index + 1,
        title: service.title,
        short: textToLexical(service.short, macros),
        metaDescription: service.metaDescription,
        meta: { title: service.metaTitle, description: service.metaDescription },
        intro: textToLexical(service.intro, macros) as unknown as ServiceDoc['intro'],
        content: sectionsToLexical(service.content ?? [], macros) as unknown as NonNullable<ServiceDoc['content']>,
        overview: service.overview.map((text) => ({ text: textToLexical(text, macros) })),
        included: service.included.map((text) => ({ text: textToLexical(text, macros) })),
        forWho: service.forWho.map((text) => ({ text: textToLexical(text, macros) })),
        steps: service.steps.map((step) => ({
          title: textToLexical(step.title, macros),
          description: textToLexical(step.description, macros),
        })),
        _status: 'published' as const,
      },
      overrideAccess: true,
    });
  }

  return SERVICES.length;
}

export async function seedProjects(payload: Payload, macros?: MacroMap): Promise<number> {
  for (const [index, project] of PROJECTS.entries()) {
    await payload.create({
      collection: 'projects',
      data: {
        slug: project.slug,
        sortOrder: index + 1,
        title: project.title,
        meta: { title: project.metaTitle, description: project.metaDescription },
        type: project.type,
        tags: project.tags.map((tag) => ({ tag })),
        role: textToLexical(project.role, macros),
        summary: textToLexical(project.summary, macros) as unknown as ProjectDoc['summary'],
        challenge: textToLexical(project.challenge, macros) as unknown as ProjectDoc['challenge'],
        approach: textToLexical(project.approach, macros) as unknown as ProjectDoc['approach'],
        outcomes: project.outcomes.map((text) => ({ text: textToLexical(text, macros) })),
        _status: 'published' as const,
      },
      overrideAccess: true,
    });
  }

  return PROJECTS.length;
}

/** Categories live in their own collection, so seed them before the issues. */
export async function seedThreadCategories(
  payload: Payload,
): Promise<{ count: number; ids: Map<string, string> }> {
  // Every category the seed uses, including any not in the standard list.
  const titles = Array.from(
    new Set([
      ...THREAD_CATEGORIES.filter((title) => title !== 'All'),
      ...THREADS.map((thread) => thread.category),
    ]),
  );
  const ids = new Map<string, string>();
  let sortOrder = 1;

  for (const title of titles) {
    const existing = await payload.find({
      collection: 'newsletter-categories',
      where: { title: { equals: title } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const doc =
      existing.docs[0] ??
      (await payload.create({
        collection: 'newsletter-categories',
        data: { title, slug: toSlug(String(title)), sortOrder },
        overrideAccess: true,
      }));
    ids.set(title, String(doc.id));
    sortOrder += 1;
  }

  return { count: titles.length, ids };
}

export async function seedThreads(
  payload: Payload,
  authorId: string,
  categoryIds: Map<string, string>,
  macros?: MacroMap,
): Promise<number> {
  for (const thread of THREADS) {
    const category = categoryIds.get(thread.category);
    if (!category) throw new Error(`Missing thread category: ${thread.category}`);
    await payload.create({
      collection: 'newsletter',
      data: {
        slug: thread.slug,
        author: authorId,
        title: thread.title,
        meta: { title: thread.metaTitle, description: thread.metaDescription },
        excerpt: textToLexical(thread.excerpt, macros),
        category,
        tags: thread.tags.map((tag) => ({ tag })),
        publishDate: thread.publishDate,
        isoDate: thread.isoDate,
        readTime: thread.readTime,
        content: sectionsToLexical(thread.sections, macros),
        _status: 'published' as const,
      },
      overrideAccess: true,
    });
  }

  return THREADS.length;
}

export async function seedFaqs(payload: Payload, macros?: MacroMap): Promise<number> {
  let sortOrder = 1;

  for (const group of FAQ_GROUPS) {
    for (const item of group.items) {
      await payload.create({
        collection: 'faqs',
        data: {
          keyId: item.id,
          sortOrder: sortOrder++,
          groupTitle: group.title as 'General' | 'Tailoring' | 'Embroidery',
          question: item.question,
          answer: textToLexical(item.answer, macros) as unknown as FaqDoc['answer'],
          featuredOnHome: Boolean(item.featuredOnHome),
          _status: 'published' as const,
        },
        overrideAccess: true,
      });
    }
  }

  return FAQ_GROUPS.reduce((total, group) => total + group.items.length, 0);
}

/** Sources are a separate collection, so seed them before the quotes. */
export async function seedTestimonialSources(payload: Payload): Promise<Map<string, string>> {
  const ids = new Map<string, string>();

  for (const source of TESTIMONIAL_SOURCES) {
    const existing = await payload.find({
      collection: 'testimonial-sources',
      where: { name: { equals: source.name } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const doc =
      existing.docs[0] ??
      (await payload.create({
        collection: 'testimonial-sources',
        data: { name: source.name, sortOrder: source.sortOrder },
        overrideAccess: true,
      }));
    ids.set(source.name, String(doc.id));
  }

  return ids;
}

export async function seedTestimonials(
  payload: Payload,
  sourceIds: Map<string, string>,
  macros?: MacroMap,
): Promise<number> {
  for (const testimonial of TESTIMONIALS) {
    const source = sourceIds.get(testimonial.source);
    if (!source) throw new Error(`Missing testimonial source: ${testimonial.source}`);
    await payload.create({
      collection: 'testimonials',
      data: {
        keyId: testimonial.id,
        quote: textToLexical(testimonial.quote, macros),
        authorName: testimonial.authorName,
        source,
        location: testimonial.location,
        approved: testimonial.approved,
        _status: 'published' as const,
      },
      overrideAccess: true,
    });
  }

  return TESTIMONIALS.length;
}
