"use client";

import type { RecommendationItem } from "@/src/lib/actions/recommendations-types";
import { cn } from "@/src/lib/utils";
import { Button } from "@heroui/react";
import NextImage from "next/image";
import Link from "next/link";
import { use, useState } from "react";
import { pictureMetrics } from "../pictures/picture-list/masonry-picture-card";
import { MasonryGrid } from "../ui/masonry-grid";
import { VideoCompactCard } from "../videos/video-compact-card";

const GRID = "grid grid-cols-2 gap-4 md:grid-cols-4";
const STACK = "flex flex-col gap-3";
const RECOMMENDED_FOOTER = 44;

function RecommendedPicture({
  item,
  columnWidth,
  tileWidth,
}: {
  item: RecommendationItem;
  columnWidth: number;
  tileWidth: number;
}) {
  const { ratio } = pictureMetrics(item);
  return (
    <div className={tileWidth < columnWidth - 1 ? "flex justify-center rounded-lg bg-default" : undefined}>
      <Link
        href={`/pictures/${item.id}`}
        className="group block rounded-lg focus-visible:outline-2 outline-theme-accent"
        style={{ width: tileWidth }}
      >
        <div className="relative overflow-hidden rounded-lg bg-default" style={{ aspectRatio: ratio }}>
          <NextImage
            src={item.imageUrl || item.thumbnailUrl}
            alt={item.title || "Picture"}
            fill
            quality={85}
            sizes={`${Math.ceil(tileWidth)}px`}
            className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </div>
        <div className="flex flex-col justify-center" style={{ height: RECOMMENDED_FOOTER }}>
          <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
          <p className="truncate text-xs text-muted-foreground">{item.reason}</p>
        </div>
      </Link>
    </div>
  );
}

export function RecommendationsSection({
  contentType,
  recommendationsPromise,
  layout = "grid",
}: {
  contentType: "video" | "picture";
  recommendationsPromise: Promise<RecommendationItem[]>;
  /** Video detail uses a YouTube-style sidebar list. */
  layout?: "grid" | "stack";
}) {
  const items = use(recommendationsPromise);
  const [showAll, setShowAll] = useState(false);

  if (items.length === 0) return null;
  const isStack = layout === "stack" && contentType === "video";
  const visible = isStack ? items : showAll ? items : items.slice(0, 4);
  const listClass = isStack ? STACK : GRID;

  return (
    <section className={isStack ? "lg:sticky lg:top-20" : undefined}>
      <h2 className={cn("font-semibold tracking-tight text-foreground", isStack ? "mb-3 text-sm" : "mb-4 text-lg")}>
        More like this
      </h2>
      {contentType === "picture" ? (
        <MasonryGrid
          items={visible}
          getKey={(item) => item.id}
          metricsOf={pictureMetrics}
          footer={RECOMMENDED_FOOTER}
          renderItem={(item, size) => <RecommendedPicture item={item} {...size} />}
        />
      ) : (
        <div className={listClass}>
          {visible.map((item) => (
            <VideoCompactCard
              key={item.id}
              id={item.id}
              title={item.title}
              thumbnailUrl={item.thumbnailUrl}
              createdAt={item.createdAt}
              subline={item.reason}
              layout={isStack ? "row" : "column"}
            />
          ))}
        </div>
      )}
      {!isStack && items.length > 4 && !showAll ? (
        <div className="mt-4 flex justify-center">
          <Button variant="tertiary" onPress={() => setShowAll(true)}>
            Show more
          </Button>
        </div>
      ) : null}
    </section>
  );
}

export function RecommendationsFallback({
  contentType,
  layout = "grid",
}: {
  contentType: "video" | "picture";
  layout?: "grid" | "stack";
}) {
  const isStack = layout === "stack" && contentType === "video";
  const count = isStack ? 5 : 4;
  return (
    <section aria-busy="true" className={isStack ? "lg:sticky lg:top-20" : undefined}>
      <h2 className={cn("font-semibold tracking-tight text-foreground", isStack ? "mb-3 text-sm" : "mb-4 text-lg")}>
        More like this
      </h2>
      <div className={isStack ? STACK : GRID}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={cn("animate-pulse", isStack && "flex gap-3")}>
            <div
              className={cn(
                "rounded-lg bg-default",
                isStack ? "aspect-video w-40 shrink-0" : contentType === "video" ? "aspect-video" : "aspect-[4/3]"
              )}
            />
            <div className={isStack ? "min-w-0 flex-1 space-y-2 pt-1" : undefined}>
              <div className={cn("h-3 rounded bg-default", isStack ? "w-full" : "mt-2 w-3/4")} />
              <div className={cn("h-2.5 rounded bg-default", isStack ? "w-2/3" : "mt-1.5 w-1/2")} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}