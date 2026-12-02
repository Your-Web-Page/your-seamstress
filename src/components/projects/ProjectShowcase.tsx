/** Module for project showcase (components/projects/ProjectShowcase.tsx). */
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import type { Project } from '@your-web-page/yourweb-core/lib/cms';
import { MediaFigure } from '@/components/content/MediaFigure';
import { Reveal } from '@/components/layout/Reveal';

/** Numbered fabric plates stand in until a project has a photo. */
const plateTones = [
  'bg-primary/10',
  'bg-muted',
  'bg-secondary',
  'bg-accent/50',
  'bg-primary/5',
  'bg-muted/70',
] as const;

/** Editorial portrait grid for showcased projects, with numbered fabric plates when no photo is set. */
export function ProjectShowcase({
  projects,
  hrefBase,
}: {
  projects: Project[];
  hrefBase: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12">
      {projects.map((project, index) => {
        const number = String(index + 1).padStart(2, '0');

        return (
          <Reveal key={project.slug}>
            <Link
              aria-label={`View ${project.title}`}
              className="group block min-w-0 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href={`${hrefBase}/${project.slug}`}
            >
              <div className="relative overflow-hidden rounded-xl border border-border/70 bg-muted">
                {project.image ? (
                  <MediaFigure alt="" aspect="portrait" image={project.image} preview />
                ) : (
                  <div
                    className={`relative flex aspect-[4/5] items-end overflow-hidden p-5 sm:p-6 ${plateTones[index % plateTones.length]}`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3 rounded-lg border border-dashed border-primary/25"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_17px,var(--primary)_17px_18px)] opacity-[0.07]"
                    />
                    <span
                      aria-hidden="true"
                      className="relative font-script text-[clamp(4.5rem,10vw,8rem)] leading-[0.7] text-primary-strong/35"
                    >
                      {number}
                    </span>
                  </div>
                )}
              </div>
              <div className="mt-4 flex items-start justify-between gap-4">
                <h2 className="min-w-0 break-words font-heading text-[clamp(1.2rem,1.6vw,1.45rem)] font-medium leading-snug tracking-tight transition-colors group-hover:text-primary-strong [overflow-wrap:anywhere]">
                  {project.title}
                </h2>
                <ArrowUpRight
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-strong"
                />
              </div>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}
