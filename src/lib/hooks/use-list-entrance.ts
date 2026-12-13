"use client";

import type { FilterState } from "@/src/lib/types/filters";
import { useEffect, useMemo, useState } from "react";

function filterSignature(filters: FilterState) {
  return [
    filters.search,
    filters.sort,
    filters.categoryId,
    filters.dateRange,
    filters.participantId,
    filters.unseenOnly,
  ].join("|");
}

/** Stagger grid items on first mount only; dim the grid while a page or filter change loads. */
export function useListEntrance(page: number, filters: FilterState, isFetching: boolean, hasItems: boolean) {
  const listKey = useMemo(() => `${page}|${filterSignature(filters)}`, [page, filters]);
  const [settledKey, setSettledKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isFetching) setSettledKey(listKey);
  }, [isFetching, listKey]);

  // Stagger only the first time the list appears; page and filter changes just crossfade.
  const shouldStagger = settledKey === null;
  const isRefetchDim = isFetching && hasItems && settledKey !== null;

  return { shouldStagger, isRefetchDim };
}