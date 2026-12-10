'use client'

import { QUOTES_PER_PAGE, useQuotes } from "@/src/lib/queries/use-quotes";
import { FilterState } from '@/src/lib/types/filters';
import { useUrlFilters } from '@/src/lib/hooks/use-url-filters';
import { useListEntrance } from "@/src/lib/hooks/use-list-entrance";
import { useSession } from "@/src/lib/auth-client";
import { canUpload, getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { useState } from "react";
import { MessageSquareQuote } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { PagedList } from "@/src/lib/queries/use-paged-list";
import { QuoteListItem } from "../../../types/types";
import { FilterBar } from "../../navigation/filter-bar";
import { CardSkeleton, EmptyState, LIST_MASONRY, ListPanel } from '../../ui/media-card';
import { ListPagination } from '../../ui/list-pagination';
import { ListUploadButton, PageHeader } from '../../ui/page-header';
import { ListStaggerItem } from "../../ui/list-stagger-item";
import { PageShell } from '../../ui/page-shell';
import QuoteComponent from "../quote/quote";

export default function QuoteList({ initial, categories, people }: { people: { id: string; name: string }[], initial: PagedList<QuoteListItem>, categories: { id: string; name: string, iconUrl?: string | null }[] }) {
  const [filters, setFilters] = useUrlFilters();
  const [page, setPage] = useState(1);
  const { data: session, isPending } = useSession();
  const mayUpload = canUpload(getEffectiveRole(session));

  const { data, isFetching, isLoading: isInitialLoading } = useQuotes(filters, page, initial);

  const quotes = data?.items ?? [];
  const total = data?.total ?? 0;
  const loading = isInitialLoading || isFetching;
  const { shouldStagger, isRefetchDim } = useListEntrance(page, filters, isFetching, quotes.length > 0);

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setPage(1);
  };

  const subtitle = data ? `${total} ${total === 1 ? "quote" : "quotes"}` : undefined;

  return (
    <PageShell>
      <PageHeader
        icon={MessageSquareQuote}
        title="Quotes"
        subtitle={subtitle}
        actions={!isPending && mayUpload ? <ListUploadButton href="/quotes/upload" label="Add quote" /> : undefined}
      />
      <FilterBar
        contentType="quote"
        filters={filters}
        onFiltersChange={handleFiltersChange}
        categories={categories}
        people={people}
      />
      <ListPanel
        scrollResetKey={page}
        footer={total > QUOTES_PER_PAGE && <ListPagination page={page} total={total} pageSize={QUOTES_PER_PAGE} onChange={setPage} />}
      >
        {loading && quotes.length === 0 ? (
          <div className={LIST_MASONRY}>
            {Array.from({ length: 12 }).map((_, i) => (
              <CardSkeleton key={i} media={i % 2 ? 'h-40' : 'h-28'} className="mb-6 break-inside-avoid" />
            ))}
          </div>
        ) : quotes.length > 0 ? (
          <div className={cn(LIST_MASONRY, isRefetchDim && "opacity-60 transition-opacity duration-150")}>
            {quotes.map((quote, idx) => (
              <ListStaggerItem key={quote.id} enabled={shouldStagger} index={idx} masonry className="break-inside-avoid">
                <QuoteComponent quote={quote} />
              </ListStaggerItem>
            ))}
          </div>
        ) : (
          <EmptyState title="No quotes found" hint="Try adjusting your filters" />
        )}
      </ListPanel>
    </PageShell>
  );
}