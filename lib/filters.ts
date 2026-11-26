import type { Project, ProjectType, ThreadCategory, ThreadEntry } from './cms';

export type ProjectFilter = 'All' | ProjectType;
export type ThreadFilter = 'All' | ThreadCategory;

export function filterProjects(projects: Project[], type: ProjectFilter): Project[] {
  if (type === 'All') return projects;
  return projects.filter((project) => project.type === type);
}

export function filterThreads(newsletter: ThreadEntry[], category: ThreadFilter, query: string): ThreadEntry[] {
  const normalizedQuery = query.trim().toLowerCase();
  return newsletter.filter((entry) => {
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
