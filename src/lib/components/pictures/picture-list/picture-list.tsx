"use client"

import type { PagedList } from "@/src/lib/queries/use-paged-list";
import { PICTURES_PER_PAGE, usePictures } from "@/src/lib/queries/use-pictures";
import { FilterState } from '@/src/lib/types/filters';
import { useUrlFilters } from '@/src/lib/hooks/use-url-filters';
import { useArrowKeyPaging, useFittedList } from "@/src/lib/hooks/use-fitted-list";
import { useListEntrance } from "@/src/lib/hooks/use-list-entrance";
import { useSession } from "@/src/lib/auth-client";
import { canUpload, getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { Images } from "lucide-react";
import { useState } from "react";
import { ImageLightbox, type LightboxOrigin } from "../../shared/image-lightbox";
import { cn } from "@/src/lib/utils";
import { MasonryGrid } from "../../ui/masonry-grid";
import { MasonryPictureCard, PICTURE_CARD_FOOTER, pictureMetrics } from "./masonry-picture-card";
import { PictureListItem } from "../../../types/types";
import { FilterBar } from "../../navigation/filter-bar";
import { ListPagination } from '../../ui/list-pagination';
import { CardSkeleton, LIST_GRID } from '../../ui/media-card';
import { EmptyState } from '../../ui/empty-state';
import { DEFAULT_FILTERS } from '@/src/lib/types/filters';
import { ListPage } from '../../ui/list-page';
import { ListUploadButton } from '../../ui/page-header';

export default function PictureList({ initial, categories, people }: { people: { id: string; name: string }[], initial: PagedList<PictureListItem>, categories: { id: string; name: string, iconUrl?: string | null }[] }) {
  const [filters, setFilters] = useUrlFilters();
  const { data: session, isPending } = useSession();
  const role = getEffectiveRole(session);
  const mayUpload = canUpload(role);
  // Masonry tiles vary in height, so pictures keep a fixed page size; the panel scrolls with pagination pinned below.
  const { page, setPage, scrollRef } = useFittedList({ defaultSize: PICTURES_PER_PAGE });
  const { data, isFetching, isLoading: isInitialLoading } = usePictures(filters, page, initial);

  const pictures = data?.items ?? [];
  const total = data?.total ?? 0;
  useArrowKeyPaging(page, Math.ceil(total / PICTURES_PER_PAGE), setPage);
  const loading = isInitialLoading || isFetching;
  const { isRefetchDim } = useListEntrance(page, filters, isFetching, pictures.length > 0);

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setPage(1);
  };

  const [lightbox, setLightbox] = useState<number | null>(null);
  const [origin, setOrigin] = useState<LightboxOrigin | null>(null);
  const subtitle = data ? `${total} ${total === 1 ? "picture" : "pictures"}` : undefined;

  return (
    <ListPage
      filterBar={
        <FilterBar
          contentType="picture"
          filters={filters}
          onFiltersChange={handleFiltersChange}
          categories={categories}
          people={people}
        />
      }
      icon={Images}
      title="Pictures"
      subtitle={subtitle}
      actions={!isPending && mayUpload ? <ListUploadButton href="/pictures/upload" label="Upload picture" /> : undefined}
      scrollRef={scrollRef}
      scrollResetKey={page}
      pagination={total > PICTURES_PER_PAGE && <ListPagination page={page} total={total} pageSize={PICTURES_PER_PAGE} onChange={setPage} />}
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
            renderItem={(picture, size) => <MasonryPictureCard picture={picture} {...size} onOpen={(tile) => {
              const box = tile.firstElementChild?.getBoundingClientRect();
              setOrigin(box && box.width > 0 ? { rect: box, ratio: box.width / box.height } : null);
              setLightbox(pictures.findIndex((p) => p.id === picture.id));
            }} />}
          />
        </div>
      )}
      <ImageLightbox
        images={pictures.map((p) => ({ url: p.imageUrl || p.thumbnailUrl || "/bg-1.jpg", title: p.title || "Untitled", href: `/pictures/${p.id}`, id: p.id }))}
        origin={origin}
        index={lightbox ?? 0}
        isOpen={lightbox !== null}
        onOpenChange={(open) => !open && setLightbox(null)}
        onIndexChange={setLightbox}
      />
      {!loading && pictures.length === 0 && (
        <EmptyState icon={Images} title={JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS) ? "Nothing matches these filters." : "No pictures here yet."} action={JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS) ? { label: "Clear filters", onPress: () => handleFiltersChange(DEFAULT_FILTERS) } : mayUpload ? { label: "Upload a picture", href: "/pictures/upload" } : undefined} />
      )}
    </ListPage>
  );
}
