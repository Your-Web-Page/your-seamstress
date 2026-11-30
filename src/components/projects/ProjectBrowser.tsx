'use client';

/** Module for project browser (components/projects/ProjectBrowser.tsx). */

import { useMemo, useRef, useState } from 'react';
import type { Project } from '@your-web-page/yourweb-core/lib/cms';
import { filterProjects, type ProjectFilter } from '@your-web-page/yourweb-core/lib/routing/filters';
import { ContentFilters } from '@/components/filters/ContentFilters';
import { Grid } from '@/components/layout/Grid';
import { Pagination } from '@/components/filters/Pagination';
import { ProjectCard } from '@/components/projects/ProjectCard';

const PROJECTS_PER_PAGE = 3;

/** Interactive Projects browser with type filters and pagination. */
export function ProjectBrowser({
  projects,
  hrefBase,
  projectsLabel,
}: {
  projects: Project[];
  hrefBase: string;
  projectsLabel: string;
}) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const [activeType, setActiveType] = useState<ProjectFilter>('All');

  const options = useMemo<ProjectFilter[]>(() => {
    const types = new Map<string, ProjectFilter>();
    for (const project of projects) {
      if (project.type) types.set(project.type, project.type);
    }
    return ['All', ...types.values()];
  }, [projects]);

  const currentType = options.includes(activeType) ? activeType : 'All';
  const filtered = filterProjects(projects, currentType);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PROJECTS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * PROJECTS_PER_PAGE;
  const pageItems = filtered.slice(pageStart, pageStart + PROJECTS_PER_PAGE);

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > pageCount || nextPage === currentPage) return;
    setPage(nextPage);
    const results = resultsRef.current;
    if (!results) return;
    // scrollIntoView and smooth scrolling are no-ops under this layout's
    // overflow: clip, so scroll explicitly and clear the sticky header.
    const header = document.querySelector<HTMLElement>('header');
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    const top = results.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  };

  return (
    <div ref={resultsRef}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <ContentFilters
          options={options}
          value={currentType}
          label={`Filter ${projectsLabel} by type`}
          onChange={(type) => {
            setActiveType(type);
            setPage(1);
          }}
        />
        <span
          aria-live="polite"
          className="font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground"
        >
          {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
        </span>
      </div>
      <Grid columns={3}>
        {pageItems.map((project) => (
          <ProjectCard key={project.slug} project={project} hrefBase={hrefBase} />
        ))}
      </Grid>
      <Pagination
        currentPage={currentPage}
        itemLabel="piece"
        label={`${currentType} ${projectsLabel} pagination`}
        onPageChange={goToPage}
        pageCount={pageCount}
        pageSize={PROJECTS_PER_PAGE}
        totalItems={filtered.length}
      />
    </div>
  );
}
