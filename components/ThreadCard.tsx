import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import type { ThreadEntry } from '@/lib/cms';
import { siteCardClass, siteCardLiftClass } from './siteStyles';
import { Reveal } from './Reveal';
import { MediaFigure } from './MediaFigure';

export function ThreadCard({ thread }: { thread: ThreadEntry }) {
  return (
    <Reveal className="h-full">
      <Link className="group block h-full min-w-0 rounded-[1.75rem] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={`/threads/${thread.slug}`}>
        <Card className={`${siteCardClass} ${siteCardLiftClass} flex h-full flex-col gap-4 p-4 md:p-5`}>
          <MediaFigure image={thread.image} alt={thread.title} />
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-semibold uppercase leading-5 tracking-[0.08em]">
            <span className="text-primary-strong">{thread.category}</span>
            <span className="font-medium text-muted-foreground">{thread.readTime} min read</span>
          </div>
          <h3 className="break-words font-heading text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-[1.05] tracking-[-0.03em] transition-colors duration-200 group-hover:text-primary-strong [overflow-wrap:anywhere]">{thread.title}</h3>
          <p className="break-words text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{thread.excerpt}</p>
          <span className="break-words font-mono text-xs font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground">{thread.publishDate}</span>
          <span className="mt-auto inline-flex items-center gap-2 pt-2 font-mono text-xs font-semibold uppercase leading-5 tracking-[0.08em] text-foreground transition-colors duration-200 group-hover:text-primary-strong">Read <ArrowRight size={13} strokeWidth={2.5} aria-hidden="true" /></span>
        </Card>
      </Link>
    </Reveal>
  );
}
