/** Module for project card (components/projects/ProjectCard.tsx). */
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import type { Project } from '@your-web-page/yourweb-core/lib/cms';
import { Reveal } from '@/components/layout/Reveal';
import { MediaFigure } from '@/components/content/MediaFigure';

/** Summary card for a project in grid listings. */
export function ProjectCard({
  project,
  hrefBase,
}: {
  project: Project;
  hrefBase: string;
}) {
  return (
    <Reveal className="h-full">
      <Link className="group block h-full min-w-0 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={`${hrefBase}/${project.slug}`}>
        <Card className="h-full">
          <CardContent className="flex flex-1 flex-col gap-4">
          <MediaFigure image={project.image} alt={project.title} preview />
          <p className="font-mono text-label font-semibold uppercase leading-5 tracking-[0.08em] text-primary-strong">{project.type}</p>
          <h3 className="break-words font-heading text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-[1.05] tracking-[-0.03em] transition-colors duration-200 group-hover:text-primary-strong [overflow-wrap:anywhere]">{project.title}</h3>
          <p className="break-words whitespace-pre-line text-copy leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{project.summary}</p>
          <span className="mt-auto inline-flex items-center gap-2 pt-2 font-mono text-label font-semibold uppercase leading-5 tracking-[0.08em] text-foreground transition-colors duration-200 group-hover:text-primary-strong">View piece <ArrowRight size={13} strokeWidth={2.5} aria-hidden="true" /></span>
          </CardContent>
        </Card>
      </Link>
    </Reveal>
  );
}
