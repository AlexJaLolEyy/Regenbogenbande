"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const MAX_PAGE_SIZE = 48; // the list APIs cap `limit` at 50

/** Number of columns the grid currently lays out, read from the computed template. */
function countColumns(grid: HTMLElement): number {
  const template = getComputedStyle(grid).gridTemplateColumns;
  return Math.max(1, template.split(" ").filter(Boolean).length);
}

/**
 * Page state for a media list whose page size follows the space available.
 *
 * On desktop the list panel has a fixed height, so `pageSize = columns x rows that fully fit`
 * (measured from the first rendered card) and pagination stays visible below the grid.
 * Below `md` the page scrolls normally and `defaultSize` is used.
 * When the size changes the first visible item stays on screen.
 */
export function useFittedList({
  defaultSize,
}: {
  defaultSize: number;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();
  const [page, setPage] = useState(() => Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1));
  const [pageSize, setPageSizeState] = useState(defaultSize);
  const pageRef = useRef(page);
  const sizeRef = useRef(pageSize);

  useEffect(() => {
    pageRef.current = page;
    sizeRef.current = pageSize;
  }, [page, pageSize]);

  // Keep the page in the URL (?page=) without a server round-trip.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (page > 1) url.searchParams.set("page", String(page));
    else url.searchParams.delete("page");
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  }, [page]);

  const applySize = useCallback((next: number) => {
    const previous = sizeRef.current;
    if (next === previous) return;
    const firstItem = (pageRef.current - 1) * previous;
    sizeRef.current = next;
    setPageSizeState(next);
    setPage(Math.floor(firstItem / next) + 1);
  }, []);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const desktop = window.matchMedia("(min-width: 768px)");

    const measure = () => {
      if (!desktop.matches) return applySize(defaultSize);
      const grid = gridRef.current;
      const card = grid?.firstElementChild as HTMLElement | null | undefined;
      if (!grid || !card) return;

      const style = getComputedStyle(scroller);
      const available = scroller.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      const gap = parseFloat(getComputedStyle(grid).rowGap) || 0;
      const cardHeight = card.getBoundingClientRect().height;
      if (available <= 0 || cardHeight <= 0) return;

      const columns = countColumns(grid);
      // One row more than fits: the list always overflows a little, so there is never an empty strip above the pager.
      const rows = Math.max(2, Math.ceil((available + gap) / (cardHeight + gap)) + 1);
      applySize(Math.min(MAX_PAGE_SIZE, columns * rows));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    // The grid grows from empty to its first row when items arrive.
    if (gridRef.current) observer.observe(gridRef.current);
    desktop.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", measure);
    };
  }, [applySize, defaultSize]);

  return { page, setPage, pageSize, scrollRef, gridRef };
}

/** Left and right arrow keys move between pages while focus is not in a form control. */
export function useArrowKeyPaging(page: number, totalPages: number, setPage: (page: number) => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true'], [role='dialog'], [role='listbox']")) return;
      if (event.key === "ArrowLeft" && page > 1) setPage(page - 1);
      if (event.key === "ArrowRight" && page < totalPages) setPage(page + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [page, totalPages, setPage]);
}
