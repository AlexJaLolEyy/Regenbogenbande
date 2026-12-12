"use client";

import { cn } from "@/src/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

type ClassNames = {
  base?: string;
  wrapper?: string;
  item?: string;
  cursor?: string;
  prev?: string;
  next?: string;
};

/** v2-compatible pagination (page count + controlled page). */
export function Pagination({
  total,
  page,
  onChange,
  classNames,
  showControls = true,
}: {
  total: number;
  page: number;
  onChange: (page: number) => void;
  color?: string;
  variant?: string;
  classNames?: ClassNames;
  showControls?: boolean;
}) {
  if (total <= 1) return null;

  const pages = Array.from({ length: total }, (_, i) => i + 1).filter((p) => {
    if (total <= 7) return true;
    if (p === 1 || p === total) return true;
    return Math.abs(p - page) <= 1;
  });

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-center gap-1", classNames?.base, classNames?.wrapper)}
    >
      {showControls ? (
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onChange(Math.max(1, page - 1))}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-default disabled:opacity-40",
            classNames?.prev
          )}
        >
          <ChevronLeft size={16} />
        </button>
      ) : null}
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          aria-current={p === page ? "page" : undefined}
          onClick={() => onChange(p)}
          className={cn(
            "flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-sm",
            p === page
              ? cn("bg-accent-soft font-semibold text-foreground", classNames?.cursor)
              : cn("text-muted-foreground hover:bg-default", classNames?.item)
          )}
        >
          {p}
        </button>
      ))}
      {showControls ? (
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= total}
          onClick={() => onChange(Math.min(total, page + 1))}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-default disabled:opacity-40",
            classNames?.next
          )}
        >
          <ChevronRight size={16} />
        </button>
      ) : null}
    </nav>
  );
}