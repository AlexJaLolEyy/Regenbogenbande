"use client";

import { useVideos, VIDEOS_PER_PAGE } from '@/src/lib/queries/use-videos';
import { FilterState } from '@/src/lib/types/filters';
import { useUrlFilters } from '@/src/lib/hooks/use-url-filters';
import { useListEntrance } from "@/src/lib/hooks/use-list-entrance";
import { useSession } from "@/src/lib/auth-client";
import { canUpload, getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { useState } from "react";
import { Clapperboard } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { PagedList } from "@/src/lib/queries/use-paged-list";
import type { VideoListItem } from "../../../types/types";
import { FilterBar } from "../../navigation/filter-bar";
import { CardSkeleton, EmptyState, LIST_GRID, ListPanel } from '../../ui/media-card';
import { ListPagination } from '../../ui/list-pagination';
import { ListUploadButton, PageHeader } from '../../ui/page-header';
import { ListStaggerItem } from "../../ui/list-stagger-item";
import { PageShell } from '../../ui/page-shell';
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
  const [page, setPage] = useState(1);
  const { data: session, isPending } = useSession();
  const mayUpload = canUpload(getEffectiveRole(session));

  const {
    data,
    isFetching,
    isLoading: isInitialLoading,
  } = useVideos(filters, page, initial);

  const videos = data?.items ?? [];
  const total = data?.total ?? 0;
  const loading = isInitialLoading || isFetching;
  const { shouldStagger, isRefetchDim } = useListEntrance(page, filters, isFetching, videos.length > 0);

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setPage(1);
  };

  const subtitle = data ? `${total} ${total === 1 ? "clip" : "clips"}` : undefined;

  return (
    <PageShell>
      <PageHeader
        icon={Clapperboard}
        title="Videos"
        subtitle={subtitle}
        actions={!isPending && mayUpload ? <ListUploadButton href="/videos/upload" label="Upload clip" /> : undefined}
      />
      <FilterBar
        contentType="video"
        filters={filters}
        onFiltersChange={handleFiltersChange}
        categories={categories}
        people={people}
      />
      <ListPanel
        scrollResetKey={page}
        footer={total > VIDEOS_PER_PAGE && <ListPagination page={page} total={total} pageSize={VIDEOS_PER_PAGE} onChange={setPage} />}
      >
        <div className={cn(LIST_GRID, isRefetchDim && "opacity-60 transition-opacity duration-150")}>
          {loading && videos.length === 0 ? (
            Array.from({ length: VIDEOS_PER_PAGE }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            videos.map((video: VideoListItem, idx: number) => (
              <ListStaggerItem key={video.id} enabled={shouldStagger} index={idx}>
                <VideoComponent video={video} />
              </ListStaggerItem>
            ))
          )}
        </div>

        {!loading && videos.length === 0 && (
          <EmptyState title="No videos found" hint="Try adjusting your filters" />
        )}
      </ListPanel>
    </PageShell>
  );
}