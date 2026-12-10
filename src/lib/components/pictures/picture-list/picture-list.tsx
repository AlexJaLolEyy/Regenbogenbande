"use client"

import type { PagedList } from "@/src/lib/queries/use-paged-list";
import { PICTURES_PER_PAGE, usePictures } from "@/src/lib/queries/use-pictures";
import { staggerDelay } from "@/src/lib/motion";
import { FilterState } from '@/src/lib/types/filters';
import { useUrlFilters } from '@/src/lib/hooks/use-url-filters';
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/src/lib/auth-client";
import { canUpload, getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { Images } from "lucide-react";
import { SegmentedControl } from "../../ui/segmented-control";
import { JustifiedGrid } from "./justified-grid";
import { PictureListItem } from "../../../types/types";
import { AnimatedGridItem } from "../../motion/animated-grid-item";
import { FilterBar } from "../../navigation/filter-bar";
import { ListPagination } from '../../ui/list-pagination';
import { CardSkeleton, EmptyState, LIST_GRID, ListPanel } from '../../ui/media-card';
import { ListUploadButton, PageHeader } from '../../ui/page-header';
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
          <JustifiedGrid pictures={pictures} />
        ) : (
          <div className={LIST_GRID}>
            {pictures.map((picture, idx) => (
              <AnimatedGridItem key={picture.id} delay={staggerDelay(idx)}>
                <PictureComponent picture={picture} mode="grid" />
              </AnimatedGridItem>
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