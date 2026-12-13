"use client";

import { useVideos, VIDEOS_PER_PAGE } from '@/src/lib/queries/use-videos';
import { FilterState } from '@/src/lib/types/filters';
import { useUrlFilters } from '@/src/lib/hooks/use-url-filters';
import { useArrowKeyPaging, useFittedList } from "@/src/lib/hooks/use-fitted-list";
import { useListEntrance } from "@/src/lib/hooks/use-list-entrance";
import { useSession } from "@/src/lib/auth-client";
import { canUpload, getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { Clapperboard } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { PagedList } from "@/src/lib/queries/use-paged-list";
import type { VideoListItem } from "../../../types/types";
import { FilterBar } from "../../navigation/filter-bar";
import { CardSkeleton, LIST_GRID } from '../../ui/media-card';
import { EmptyState } from '../../ui/empty-state';
import { DEFAULT_FILTERS } from '@/src/lib/types/filters';
import { ListPagination } from '../../ui/list-pagination';
import { ListPage } from '../../ui/list-page';
import { ListUploadButton } from '../../ui/page-header';
import { ListStaggerItem } from "../../ui/list-stagger-item";
import VideoComponent from "../video/video";

export default function VideoList({
  initial,
  categories,
  people,
}: {
  initial: PagedList<VideoListItem>,
  people: { id: string; name: string }[],
  categories: { id: string; name: string, iconUrl?: string | null }[]
}) {
  const [filters, setFilters] = useUrlFilters();
  const { data: session, isPending } = useSession();
  const mayUpload = canUpload(getEffectiveRole(session));

  const { page, setPage, pageSize, scrollRef, gridRef } = useFittedList({ defaultSize: VIDEOS_PER_PAGE });
  const {
    data,
    isFetching,
    isLoading: isInitialLoading,
  } = useVideos(filters, page, initial, pageSize);

  const videos = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / pageSize);
  useArrowKeyPaging(page, totalPages, setPage);
  const loading = isInitialLoading || isFetching;
  const { shouldStagger, isRefetchDim } = useListEntrance(page, filters, isFetching, videos.length > 0);

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setPage(1);
  };

  const subtitle = data ? `${total} ${total === 1 ? "clip" : "clips"}` : undefined;

  return (
    <ListPage
      filterBar={
        <FilterBar
          contentType="video"
          boxed
          filters={filters}
          onFiltersChange={handleFiltersChange}
          categories={categories}
          people={people}
        />
      }
      icon={Clapperboard}
      title="Videos"
      subtitle={subtitle}
      actions={!isPending && mayUpload ? <ListUploadButton href="/videos/upload" label="Upload clip" /> : undefined}
      scrollRef={scrollRef}
      scrollResetKey={page}
      pagination={totalPages > 1 && <ListPagination page={page} total={total} pageSize={pageSize} onChange={setPage} />}
    >
      <div ref={gridRef} className={cn(LIST_GRID, isRefetchDim && "opacity-60 transition-opacity duration-150")}>
        {loading && videos.length === 0 ? (
          Array.from({ length: pageSize }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          videos.map((video: VideoListItem, idx: number) => (
            <ListStaggerItem key={video.id} enabled={shouldStagger} index={idx}>
              <VideoComponent video={video} priority={idx < 3} />
            </ListStaggerItem>
          ))
        )}
      </div>

      {!loading && videos.length === 0 && (
        <EmptyState icon={Clapperboard} title={JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS) ? "Nothing matches these filters." : "No clips here yet."} action={JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS) ? { label: "Clear filters", onPress: () => handleFiltersChange(DEFAULT_FILTERS) } : mayUpload ? { label: "Upload a clip", href: "/videos/upload" } : undefined} />
      )}
    </ListPage>
  );
}
