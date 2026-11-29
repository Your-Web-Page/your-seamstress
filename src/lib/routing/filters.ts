import type { Project, ProjectType, PostCategory, PostEntry } from '../cms';

export type ProjectFilter = 'All' | ProjectType;
export type PostFilter = 'All' | PostCategory;

/** Filter gallery projects by type, returning all when `type` is `'All'`. */
export function filterProjects(projects: Project[], type: ProjectFilter): Project[] {
  if (type === 'All') return projects;
  return projects.filter((project) => project.type === type);
}

/** Filter blog posts by category and a case-insensitive search query across text fields. */
export function filterPosts(posts: PostEntry[], category: PostFilter, query: string): PostEntry[] {
  const normalizedQuery = query.trim().toLowerCase();
  return posts.filter((entry) => {
    if (category !== 'All' && entry.category !== category) return false;
    if (!normalizedQuery) return true;
    const searchable = [
      entry.title,
      entry.meta?.title || '',
      entry.meta?.description || '',
      entry.category,
      entry.excerpt,
      ...entry.tags,
      ...(entry.sections ?? []).flatMap((section) => [
        section.heading || '',
        ...(section.paragraphs || []),
        ...(section.bullets || []),
      ]),
    ].join(' ').toLowerCase();
    return searchable.includes(normalizedQuery);
  });
}
