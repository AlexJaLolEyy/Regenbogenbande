import { CardSkeleton, LIST_GRID, LIST_MASONRY, ListPanel } from "./media-card";
import { PageShell } from "./page-shell";

/** Route-level loading skeleton shared by the video, picture and quote lists. */
export function ListLoading({ masonry = false, count = 12 }: { title?: string; masonry?: boolean; count?: number }) {
  return (
    <PageShell>
      <div className="h-14 shrink-0 rounded-2xl border border-border bg-card/40" />
      <div className="h-16 shrink-0 rounded-2xl border border-border bg-card/40" />
      <ListPanel>
        <div className={masonry ? LIST_MASONRY : LIST_GRID}>
          {Array.from({ length: count }).map((_, i) => (
            <CardSkeleton
              key={i}
              className={masonry ? "mb-6 break-inside-avoid" : undefined}
              media={masonry ? (i % 2 ? "h-40" : "h-28") : "aspect-video"}
            />
          ))}
        </div>
      </ListPanel>
    </PageShell>
  );
}