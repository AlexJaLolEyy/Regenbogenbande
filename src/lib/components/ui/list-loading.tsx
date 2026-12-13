import { CardSkeleton, LIST_GRID, LIST_MASONRY, ListPanel } from "./media-card";
import { PageShell } from "./page-shell";

/** Route-level loading skeleton shared by the video, picture and quote lists. */
export function ListLoading({ masonry = false, count = 12 }: { title?: string; masonry?: boolean; count?: number }) {
  return (
    <PageShell>
      <div className="h-9 w-40 shrink-0 rounded-md bg-default" />
      <div className="h-10 shrink-0 rounded-md bg-default" />
      <ListPanel>
        <div className={masonry ? LIST_MASONRY : LIST_GRID}>
          {Array.from({ length: count }).map((_, i) => (
            <CardSkeleton
              key={i}
              className={masonry ? "mb-3 break-inside-avoid md:mb-4" : undefined}
              footer={!masonry}
              media={masonry ? (i % 2 ? "h-40" : "h-28") : "aspect-video"}
            />
          ))}
        </div>
      </ListPanel>
    </PageShell>
  );
}