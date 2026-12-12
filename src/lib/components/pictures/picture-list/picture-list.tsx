"use client"

import type { PagedList } from "@/src/lib/queries/use-paged-list";
import { PICTURES_PER_PAGE, usePictures } from "@/src/lib/queries/use-pictures";
import { FilterState } from '@/src/lib/types/filters';
import { useUrlFilters } from '@/src/lib/hooks/use-url-filters';
import { useListEntrance } from "@/src/lib/hooks/use-list-entrance";
import { useState } from "react";
import { useSession } from "@/src/lib/auth-client";
import { canUpload, getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { Images } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { MasonryGrid } from "../../ui/masonry-grid";
import { MasonryPictureCard, PICTURE_CARD_FOOTER, pictureMetrics } from "./masonry-picture-card";
import { PictureListItem } from "../../../types/types";
import { FilterBar } from "../../navigation/filter-bar";
import { ListPagination } from '../../ui/list-pagination';
import { CardSkeleton, EmptyState, LIST_GRID, ListPanel } from '../../ui/media-card';
import { ListUploadButton, PageHeader } from '../../ui/page-header';
import { PageShell } from '../../ui/page-shell';

export default function PictureList({ initial, categories, people }: { people: { id: string; name: string }[], initial: PagedList<PictureListItem>, categories: { id: string; name: string, iconUrl?: string | null }[] }) {
  const [filters, setFilters] = useUrlFilters();
  const [page, setPage] = useState(1);
  const { data: session, isPending } = useSession();
  const role = getEffectiveRole(session);
  const mayUpload = canUpload(role);
  const { data, isFetching, isLoading: isInitialLoading } = usePictures(filters, page, initial);

  const pictures = data?.items ?? [];
  const total = data?.total ?? 0;
  const loading = isInitialLoading || isFetching;
  const { isRefetchDim } = useListEntrance(page, filters, isFetching, pictures.length > 0);

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setPage(1);
  };

  const subtitle = data ? `${total} ${total === 1 ? "picture" : "pictures"}` : undefined;

  return (
    <PageShell>
      <PageHeader
        icon={Images}
        title="Pictures"
        subtitle={subtitle}
        actions={!isPending && mayUpload ? <ListUploadButton href="/pictures/upload" label="Upload picture" /> : undefined}
      />
      <FilterBar
        contentType="picture"
        filters={filters}
        onFiltersChange={handleFiltersChange}
        categories={categories}
        people={people}
      />
      <ListPanel
        scrollResetKey={page}
        footer={total > PICTURES_PER_PAGE && <ListPagination page={page} total={total} pageSize={PICTURES_PER_PAGE} onChange={setPage} />}
      >
        {loading && pictures.length === 0 ? (
          <div className={LIST_GRID}>
            {Array.from({ length: 12 }).map((_, i) => (
              <CardSkeleton key={i} media="aspect-[4/3]" />
            ))}
          </div>
        ) : (
          <div className={cn(isRefetchDim && "opacity-60 transition-opacity duration-150")}>
            <MasonryGrid
              items={pictures}
              getKey={(picture) => picture.id}
              metricsOf={pictureMetrics}
              footer={PICTURE_CARD_FOOTER}
              renderItem={(picture, size) => <MasonryPictureCard picture={picture} {...size} />}
            />
          </div>
        )}
        {!loading && pictures.length === 0 && (
          <EmptyState title="No pictures found" hint="Try adjusting your filters" />
        )}
      </ListPanel>
    </PageShell>
  );
}