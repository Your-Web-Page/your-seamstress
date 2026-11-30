'use client';

/** Module for post browser (components/posts/PostBrowser.tsx). */

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { PostEntry } from '@abdulmalik813/yourweb-core/lib/cms';
import { filterPosts, type PostFilter } from '@abdulmalik813/yourweb-core/lib/routing/filters';
import { ContentFilters } from '@/components/filters/ContentFilters';
import { Grid } from '@/components/layout/Grid';
import { Pagination } from '@/components/filters/Pagination';
import { PostCard } from '@/components/posts/PostCard';

const POSTS_PER_PAGE = 6;

/** Interactive posts archive with category filters, live search, and pagination. */
export function PostBrowser({
  posts,
  categoryOptions,
  hrefBase = '/posts',
  label = 'Posts',
}: {
  posts: PostEntry[];
  categoryOptions: string[];
  hrefBase?: string;
  label?: string;
}) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const [activeCategory, setActiveCategory] = useState<PostFilter>('All');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PostEntry[] | null>(null);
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
        collection: 'posts',
        q: trimmed,
        category: activeCategory,
      });

      fetch(`/api/core/search?${params.toString()}`)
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

  const categories: PostFilter[] = [
    'All',
    ...Array.from(new Set([...categoryOptions, ...posts.map((entry) => entry.category)].filter(Boolean))),
  ];

  const isDefaultView = !query.trim() && activeCategory === 'All';
  const displayed = isDefaultView
    ? posts
    : searchResults !== null
      ? searchResults
      : filterPosts(posts, activeCategory, query);

  const pageCount = Math.max(1, Math.ceil(displayed.length / POSTS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * POSTS_PER_PAGE;
  const pageItems = displayed.slice(pageStart, pageStart + POSTS_PER_PAGE);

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
          label={`Filter ${label} by category`}
          onChange={(cat) => {
            setActiveCategory(cat);
            setPage(1);
            if (cat === 'All' && !query.trim()) setSearchResults(null);
          }}
        />
        <div className="flex min-w-[min(100%,280px)] flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="post-search">Search {label}</Label>
            {isSearching && (
              <span className="inline-flex items-center gap-1 font-mono text-label text-muted-foreground">
                <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                Searching...
              </span>
            )}
          </div>
          <Input
            id="post-search"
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
          <Grid columns={3}>{pageItems.map((entry) => <PostCard key={entry.slug} post={entry} hrefBase={hrefBase} />)}</Grid>
          <Pagination
            currentPage={currentPage}
            itemLabel="post"
            label={`${label} pagination`}
            onPageChange={goToPage}
            pageCount={pageCount}
            pageSize={POSTS_PER_PAGE}
            totalItems={displayed.length}
          />
        </>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No posts found</EmptyTitle>
            <EmptyDescription>Nothing matches that search. Try a different keyword or category.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
}
