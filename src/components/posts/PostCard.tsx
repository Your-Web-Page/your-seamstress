/** Module for post card (components/posts/PostCard.tsx). */
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import type { PostEntry } from '@your-web-page/yourweb-core/lib/cms';
import { Reveal } from '@/components/layout/Reveal';
import { MediaFigure } from '@/components/content/MediaFigure';

/** Summary card for a published post in archive grids. */
export function PostCard({
  post,
  hrefBase = '/posts',
}: {
  post: PostEntry;
  hrefBase?: string;
}) {
  return (
    <Reveal className="h-full">
      <Link className="group block h-full min-w-0 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={`${hrefBase}/${post.slug}`}>
        <Card className="h-full">
          <CardContent className="flex flex-1 flex-col gap-4">
          <MediaFigure image={post.image} alt={post.title} preview />
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-label font-semibold uppercase leading-5 tracking-[0.08em]">
            <span className="text-primary-strong">{post.category}</span>
            <span className="font-medium text-muted-foreground">{post.readTime} min read</span>
          </div>
          <h3 className="break-words font-heading text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-[1.05] tracking-[-0.03em] transition-colors duration-200 group-hover:text-primary-strong [overflow-wrap:anywhere]">{post.title}</h3>
          <p className="break-words whitespace-pre-line text-copy leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{post.excerpt}</p>
          <span className="break-words font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground">{post.publishDate}</span>
          <span className="mt-auto inline-flex items-center gap-2 pt-2 font-mono text-label font-semibold uppercase leading-5 tracking-[0.08em] text-foreground transition-colors duration-200 group-hover:text-primary-strong">Read <ArrowRight size={13} strokeWidth={2.5} aria-hidden="true" /></span>
          </CardContent>
        </Card>
      </Link>
    </Reveal>
  );
}
