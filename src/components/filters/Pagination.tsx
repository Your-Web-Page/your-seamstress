'use client';

/** Module for pagination (components/filters/Pagination.tsx). */

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Pagination as PaginationRoot,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from '@/components/ui/pagination';

/** PageEntry type. */
type PageEntry = number | 'ellipsis';

/**
 * getPageEntries.
 * @param currentPage - The current page parameter.
 * @param pageCount - The page count parameter.
 */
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

/** PaginationProps interface. */
interface PaginationProps {
  currentPage: number;
  itemLabel: string;
  label: string;
  onPageChange: (page: number) => void;
  pageCount: number;
  pageSize: number;
  totalItems: number;
}

/** Paginated navigation controls with item count summary and ellipsis truncation. */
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
    <PaginationRoot
      aria-label={label}
      className="mt-10 flex-wrap items-center justify-between gap-4 border-t border-border pt-5"
    >
      <p className="font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground">
        Showing {pageStart + 1} to {pageEnd} of {totalItems} {itemsLabel}
      </p>
      <PaginationContent className="flex flex-wrap items-center gap-1">
        <PaginationItem>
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
        </PaginationItem>
        {pageEntries.map((entry, index) =>
          entry === 'ellipsis' ? (
            <PaginationItem key={`ellipsis-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={entry}>
              <Button
                type="button"
                variant={entry === currentPage ? 'default' : 'ghost'}
                size="sm"
                aria-current={entry === currentPage ? 'page' : undefined}
                aria-label={`Go to page ${entry}`}
                onClick={() => onPageChange(entry)}
              >
                {entry}
              </Button>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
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
        </PaginationItem>
      </PaginationContent>
    </PaginationRoot>
  );
}
