'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

interface PaginationProps {
  currentPage: number;
  itemLabel: string;
  label: string;
  onPageChange: (page: number) => void;
  pageCount: number;
  pageSize: number;
  totalItems: number;
}

export function Pagination({
  currentPage,
  itemLabel,
  label,
  onPageChange,
  pageCount,
  pageSize,
  totalItems,
}: PaginationProps) {
  if (pageCount <= 1) return null;

  const pageStart = (currentPage - 1) * pageSize;
  const pageEnd = Math.min(pageStart + pageSize, totalItems);
  const pageEntries = getPageEntries(currentPage, pageCount);
  const itemsLabel = totalItems === 1 ? itemLabel : `${itemLabel}s`;

  return (
    <nav
      aria-label={label}
      className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5"
    >
      <p className="font-mono text-xs font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground">
        Showing {pageStart + 1} to {pageEnd} of {totalItems} {itemsLabel}
      </p>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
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
              onClick={() => onPageChange(entry)}
            >
              {entry}
            </Button>
          ),
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === pageCount}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
