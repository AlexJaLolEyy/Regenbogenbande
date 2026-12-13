'use client'

import { QUOTES_PER_PAGE, useQuotes } from "@/src/lib/queries/use-quotes";
import { FilterState } from '@/src/lib/types/filters';
import { useUrlFilters } from '@/src/lib/hooks/use-url-filters';
import { useArrowKeyPaging, useFittedList } from "@/src/lib/hooks/use-fitted-list";
import { useListEntrance } from "@/src/lib/hooks/use-list-entrance";
import { useSession } from "@/src/lib/auth-client";
import { canUpload, getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { MessageSquareQuote } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { PagedList } from "@/src/lib/queries/use-paged-list";
import { QuoteListItem } from "../../../types/types";
import { FilterBar } from "../../navigation/filter-bar";
import { CardSkeleton, LIST_MASONRY } from '../../ui/media-card';
import { EmptyState } from '../../ui/empty-state';
import { DEFAULT_FILTERS } from '@/src/lib/types/filters';
import { ListPagination } from '../../ui/list-pagination';
import { ListPage } from '../../ui/list-page';
import { ListUploadButton } from '../../ui/page-header';
import { ListStaggerItem } from "../../ui/list-stagger-item";
import QuoteComponent from "../quote/quote";

export default function QuoteList({ initial, categories, people }: { people: { id: string; name: string }[], initial: PagedList<QuoteListItem>, categories: { id: string; name: string, iconUrl?: string | null }[] }) {
  const [filters, setFilters] = useUrlFilters();
  const { data: session, isPending } = useSession();
  const mayUpload = canUpload(getEffectiveRole(session));

  // Masonry cards vary in height, so quotes keep a fixed page size; the panel scrolls with pagination pinned below.
  const { page, setPage, scrollRef } = useFittedList({ defaultSize: QUOTES_PER_PAGE });
  const { data, isFetching, isLoading: isInitialLoading } = useQuotes(filters, page, initial);

  const quotes = data?.items ?? [];
  const total = data?.total ?? 0;
  useArrowKeyPaging(page, Math.ceil(total / QUOTES_PER_PAGE), setPage);
  const loading = isInitialLoading || isFetching;
  const { shouldStagger, isRefetchDim } = useListEntrance(page, filters, isFetching, quotes.length > 0);

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setPage(1);
  };

  const subtitle = data ? `${total} ${total === 1 ? "quote" : "quotes"}` : undefined;

  return (
    <ListPage
      filterBar={
        <FilterBar
          contentType="quote"
          filters={filters}
          onFiltersChange={handleFiltersChange}
          categories={categories}
          people={people}
        />
      }
      icon={MessageSquareQuote}
      title="Quotes"
      subtitle={subtitle}
      actions={!isPending && mayUpload ? <ListUploadButton href="/quotes/upload" label="Add quote" /> : undefined}
      scrollRef={scrollRef}
      scrollResetKey={page}
      pagination={total > QUOTES_PER_PAGE && <ListPagination page={page} total={total} pageSize={QUOTES_PER_PAGE} onChange={setPage} />}
    >
      {loading && quotes.length === 0 ? (
        <div className={LIST_MASONRY}>
          {Array.from({ length: 12 }).map((_, i) => (
            <CardSkeleton key={i} media={i % 2 ? 'h-40' : 'h-28'} className="mb-3 break-inside-avoid md:mb-4" />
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
        <EmptyState icon={MessageSquareQuote} title={JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS) ? "Nothing matches these filters." : "No quotes here yet."} action={JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS) ? { label: "Clear filters", onPress: () => handleFiltersChange(DEFAULT_FILTERS) } : mayUpload ? { label: "Add a quote", href: "/quotes/upload" } : undefined} />
      )}
    </ListPage>
  );
}
