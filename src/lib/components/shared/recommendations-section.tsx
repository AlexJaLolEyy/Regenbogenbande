"use client";

import type { RecommendationItem } from "@/src/lib/actions/recommendations-types";
import { cn } from "@/src/lib/utils";
import { Button } from "@/src/lib/heroui";
import NextImage from "next/image";
import Link from "next/link";
import { use, useState } from "react";
import { VideoCompactCard } from "../videos/video-compact-card";

const GRID = "grid grid-cols-2 gap-4 md:grid-cols-4";
const STACK = "flex flex-col gap-3";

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
      <div className={listClass}>
        {visible.map((item) =>
          contentType === "video" ? (
            <VideoCompactCard
              key={item.id}
              id={item.id}
              title={item.title}
              thumbnailUrl={item.thumbnailUrl}
              createdAt={item.createdAt}
              subline={item.reason}
              layout={isStack ? "row" : "column"}
            />
          ) : (
            <Link key={item.id} href={`/pictures/${item.id}`} className="group block rounded-xl focus-visible:outline-2 outline-theme-accent">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-default">
                <NextImage
                  src={item.imageUrl || item.thumbnailUrl}
                  alt=""
                  fill
                  className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </div>
              <p className="mt-2 truncate text-sm font-medium text-foreground">{item.title}</p>
              <p className="truncate text-xs text-muted-foreground">{item.reason}</p>
            </Link>
          )
        )}
      </div>
      {!isStack && items.length > 4 && !showAll ? (
        <div className="mt-4 flex justify-center">
          <Button variant="flat" onPress={() => setShowAll(true)}>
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
                "rounded-xl bg-default",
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