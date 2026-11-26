'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ThreadEntry } from '@/lib/cms';
import { filterThreads, type ThreadFilter } from '@/lib/filters';
import { ContentFilters } from './ContentFilters';
import { Grid } from './Grid';
import { ThreadCard } from './ThreadCard';

const THREADS_PER_PAGE = 6;

type PageEntry = number | 'ellipsis';

function getPageEntries(currentPage: number, pageCount: number): PageEntry[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const pages = Array.from(
    new Set([1, pageCount, currentPage - 1, currentPage, currentPage + 1]),
  )
    .filter((page) => page >= 1 && page <= pageCount)
    .sort((a, b) => a - b);

  const entries: PageEntry[] = [];
  let previous = 0;
  for (const page of pages) {
    if (previous && page - previous > 1) entries.push('ellipsis');
    entries.push(page);
    previous = page;
  }
  return entries;
}

export function ThreadBrowser({ threads, categoryOptions }: { threads: ThreadEntry[]; categoryOptions: string[] }) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const [activeCategory, setActiveCategory] = useState<ThreadFilter>('All');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ThreadEntry[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed && activeCategory === 'All') {
      return;
    }

    let isCancelled = false;
    const timeoutId = setTimeout(() => {
      setIsSearching(true);
      const params = new URLSearchParams({
        collection: 'newsletter',
        q: trimmed,
        category: activeCategory,
      });

      fetch(`/api/search?${params.toString()}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!isCancelled) {
            if (data?.docs && Array.isArray(data.docs)) {
              setSearchResults(data.docs);
            } else {
              setSearchResults(null);
            }
            setIsSearching(false);
          }
        })
        .catch(() => {
          if (!isCancelled) {
            setSearchResults(null);
            setIsSearching(false);
          }
        });
    }, 200);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [query, activeCategory]);

  const categories: ThreadFilter[] = [
    'All',
    ...Array.from(new Set([...categoryOptions, ...threads.map((entry) => entry.category)].filter(Boolean))),
  ];

  const isDefaultView = !query.trim() && activeCategory === 'All';
  const displayed = isDefaultView
    ? threads
    : searchResults !== null
      ? searchResults
      : filterThreads(threads, activeCategory, query);

  const pageCount = Math.max(1, Math.ceil(displayed.length / THREADS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * THREADS_PER_PAGE;
  const pageItems = displayed.slice(pageStart, pageStart + THREADS_PER_PAGE);
  const pageEntries = getPageEntries(currentPage, pageCount);

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > pageCount || nextPage === currentPage) return;
    setPage(nextPage);
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div ref={resultsRef}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <ContentFilters
          options={categories}
          value={activeCategory}
          label="Filter Threads by topic"
          onChange={(cat) => {
            setActiveCategory(cat);
            setPage(1);
            if (cat === 'All' && !query.trim()) setSearchResults(null);
          }}
        />
        <div className="flex min-w-[min(100%,280px)] flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label className="font-mono text-xs font-semibold uppercase leading-5 tracking-[0.1em]" htmlFor="thread-search">Search Threads</Label>
            {isSearching && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                Searching...
              </span>
            )}
          </div>
          <Input
            id="thread-search"
            type="search"
            placeholder="Search by keyword"
            value={query}
            onChange={(event) => {
              const val = event.target.value;
              setQuery(val);
              setPage(1);
              if (!val.trim() && activeCategory === 'All') setSearchResults(null);
            }}
          />
        </div>
      </div>
      {displayed.length > 0 ? (
        <>
          <Grid columns={3}>{pageItems.map((entry) => <ThreadCard key={entry.slug} thread={entry} />)}</Grid>
          {pageCount > 1 ? (
            <nav
              aria-label="Threads pagination"
              className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5"
            >
              <p className="font-mono text-xs font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground">
                Showing {pageStart + 1} to {Math.min(pageStart + THREADS_PER_PAGE, displayed.length)} of {displayed.length}
              </p>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Previous</span>
                </Button>
                {pageEntries.map((entry, index) =>
                  entry === 'ellipsis' ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-2 font-mono text-xs text-muted-foreground"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  ) : (
                    <Button
                      key={entry}
                      type="button"
                      variant={entry === currentPage ? 'default' : 'ghost'}
                      size="sm"
                      aria-current={entry === currentPage ? 'page' : undefined}
                      aria-label={`Go to page ${entry}`}
                      onClick={() => goToPage(entry)}
                    >
                      {entry}
                    </Button>
                  ),
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === pageCount}
                  aria-label="Next page"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </nav>
          ) : null}
        </>
      ) : (
        <Empty className="min-h-56 rounded-[1.75rem] border border-dashed border-border bg-card p-8">
          <EmptyHeader>
            <EmptyTitle>No issues found</EmptyTitle>
            <EmptyDescription>Nothing matches that search. Try a different keyword or category.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
}
