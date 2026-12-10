"use client"

import type { PagedList } from "@/src/lib/queries/use-paged-list";
import { PICTURES_PER_PAGE, usePictures } from "@/src/lib/queries/use-pictures";
import { FilterState } from '@/src/lib/types/filters';
import { useUrlFilters } from '@/src/lib/hooks/use-url-filters';
import { useListEntrance } from "@/src/lib/hooks/use-list-entrance";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/src/lib/auth-client";
import { canUpload, getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { Images } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { SegmentedControl } from "../../ui/segmented-control";
import { JustifiedGrid } from "./justified-grid";
import { PictureListItem } from "../../../types/types";
import { FilterBar } from "../../navigation/filter-bar";
import { ListPagination } from '../../ui/list-pagination';
import { CardSkeleton, EmptyState, LIST_GRID, ListPanel } from '../../ui/media-card';
import { ListUploadButton, PageHeader } from '../../ui/page-header';
import { ListStaggerItem } from "../../ui/list-stagger-item";
import { PageShell } from '../../ui/page-shell';
import PictureComponent from "../picture/picture";

export default function PictureList({ initial, categories, people }: { people: { id: string; name: string }[], initial: PagedList<PictureListItem>, categories: { id: string; name: string, iconUrl?: string | null }[] }) {
  const [filters, setFilters] = useUrlFilters();
  const [page, setPage] = useState(1);
  const { data: session, isPending } = useSession();
  const role = getEffectiveRole(session);
  const mayUpload = canUpload(role);
  const canToggleLayout = process.env.NODE_ENV !== "production" || role === "admin" || role === "owner";
  const searchParams = useSearchParams();
  const layout: "uniform" | "justified" = searchParams.get("layout") === "justified" ? "justified" : "uniform";
  const changeLayout = (key: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("layout", key);
    window.history.replaceState(null, "", url);
  };
  const { data, isFetching, isLoading: isInitialLoading } = usePictures(filters, page, initial);

  const pictures = data?.items ?? [];
  const total = data?.total ?? 0;
  const loading = isInitialLoading || isFetching;
  const { shouldStagger, isRefetchDim } = useListEntrance(page, filters, isFetching, pictures.length > 0);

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
        actions={
          <div className="flex items-center gap-2">
            {canToggleLayout && (
              <SegmentedControl
                aria-label="Picture layout"
                value={layout}
                onChange={changeLayout}
                items={[{ key: "uniform", label: "Uniform" }, { key: "justified", label: "Justified" }]}
              />
            )}
            {!isPending && mayUpload && <ListUploadButton href="/pictures/upload" label="Upload picture" />}
          </div>
        }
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
        ) : layout === "justified" ? (
          <div className={cn(isRefetchDim && "opacity-60 transition-opacity duration-150")}>
            <JustifiedGrid pictures={pictures} />
          </div>
        ) : (
          <div className={cn(LIST_GRID, isRefetchDim && "opacity-60 transition-opacity duration-150")}>
            {pictures.map((picture, idx) => (
              <ListStaggerItem key={picture.id} enabled={shouldStagger} index={idx}>
                <PictureComponent picture={picture} mode="grid" />
              </ListStaggerItem>
            ))}
          </div>
        )}
        {!loading && pictures.length === 0 && (
          <EmptyState title="No pictures found" hint="Try adjusting your filters" />
        )}
      </ListPanel>
    </PageShell>
  );
}