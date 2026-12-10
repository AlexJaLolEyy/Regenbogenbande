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

/** Stagger grid items once per page/filter set; dim the grid on background refetch. */
export function useListEntrance(page: number, filters: FilterState, isFetching: boolean, hasItems: boolean) {
  const listKey = useMemo(() => `${page}|${filterSignature(filters)}`, [page, filters]);
  const [settledKey, setSettledKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isFetching) setSettledKey(listKey);
  }, [isFetching, listKey]);

  const shouldStagger = settledKey !== listKey;
  const isRefetchDim = isFetching && hasItems && settledKey === listKey;

  return { shouldStagger, isRefetchDim };
}