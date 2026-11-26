'use client';

import { useRef, useState } from 'react';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import type { Project } from '@/lib/cms';
import { filterProjects, type ProjectFilter } from '@/lib/filters';
import { ContentFilters } from './ContentFilters';
import { Grid } from './Grid';
import { Pagination } from './Pagination';
import { ProjectCard } from './ProjectCard';

const PROJECTS_PER_PAGE = 3;

export function WorkBrowser({ projects }: { projects: Project[] }) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>('All');
  const [page, setPage] = useState(1);
  const filters: ProjectFilter[] = ['All', ...Array.from(new Set(projects.map((project) => project.type)))];
  const filtered = filterProjects(projects, activeFilter);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PROJECTS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * PROJECTS_PER_PAGE;
  const pageItems = filtered.slice(pageStart, pageStart + PROJECTS_PER_PAGE);

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > pageCount || nextPage === currentPage) return;
    setPage(nextPage);
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <ContentFilters
          options={filters}
          value={activeFilter}
          label="Filter projects by type"
          onChange={(nextFilter) => {
            setActiveFilter(nextFilter);
            setPage(1);
          }}
        />
        <span className="font-mono text-xs font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
        </span>
      </div>
      {filtered.length ? (
        <div ref={resultsRef}>
          <Grid columns={3}>
            {pageItems.map((project) => <ProjectCard key={project.slug} project={project} />)}
          </Grid>
          <Pagination
            currentPage={currentPage}
            itemLabel="project"
            label="Project gallery pagination"
            onPageChange={goToPage}
            pageCount={pageCount}
            pageSize={PROJECTS_PER_PAGE}
            totalItems={filtered.length}
          />
        </div>
      ) : (
        <Empty className="min-h-56 rounded-[1.75rem] border border-dashed border-border bg-card p-8">
          <EmptyHeader>
            <EmptyTitle>No projects found</EmptyTitle>
            <EmptyDescription>There are no projects in this category yet.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </>
  );
}
