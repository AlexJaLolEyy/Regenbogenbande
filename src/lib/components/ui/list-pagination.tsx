"use client";

import { cn } from "@/src/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Footer pagination for the media lists. Renders nothing when there is only one page. */
export function ListPagination({
  page,
  total,
  pageSize,
  onChange,
}: {
  page: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => {
    if (totalPages <= 7) return true;
    if (p === 1 || p === totalPages) return true;
    return Math.abs(p - page) <= 1;
  });

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(Math.max(1, page - 1))}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-default disabled:opacity-40"
      >
        <ChevronLeft size={16} />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          aria-current={p === page ? "page" : undefined}
          onClick={() => onChange(p)}
          className={cn(
            "flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-sm",
            p === page ? "bg-accent-soft font-semibold text-foreground" : "text-muted-foreground hover:bg-default"
          )}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-default disabled:opacity-40"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}