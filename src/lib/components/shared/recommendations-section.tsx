"use client";

import type { RecommendationItem } from "@/src/lib/actions/recommendations-types";
import { Button } from "@/src/lib/heroui";
import NextImage from "next/image";
import Link from "next/link";
import { use, useState } from "react";
import { VideoCompactCard } from "../videos/video-compact-card";

const GRID = "grid grid-cols-2 gap-4 md:grid-cols-4";

export function RecommendationsSection({
  contentType,
  recommendationsPromise,
}: {
  contentType: "video" | "picture";
  recommendationsPromise: Promise<RecommendationItem[]>;
}) {
  const items = use(recommendationsPromise);
  const [showAll, setShowAll] = useState(false);

  if (items.length === 0) return null;
  const visible = showAll ? items : items.slice(0, 4);

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold tracking-tight text-foreground">More like this</h2>
      <div className={GRID}>
        {visible.map((item) =>
          contentType === "video" ? (
            <VideoCompactCard
              key={item.id}
              id={item.id}
              title={item.title}
              thumbnailUrl={item.thumbnailUrl}
              createdAt={item.createdAt}
              subline={item.reason}
            />
          ) : (
            <Link key={item.id} href={`/pictures/${item.id}`} className="group block rounded-xl focus-visible:outline-2 outline-theme-accent">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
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
      {items.length > 4 && !showAll ? (
        <div className="mt-4 flex justify-center">
          <Button variant="flat" onPress={() => setShowAll(true)}>
            Show more
          </Button>
        </div>
      ) : null}
    </section>
  );
}

export function RecommendationsFallback({ contentType }: { contentType: "video" | "picture" }) {
  return (
    <section aria-busy="true">
      <h2 className="mb-4 text-lg font-semibold tracking-tight text-foreground">More like this</h2>
      <div className={GRID}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className={`${contentType === "video" ? "aspect-video" : "aspect-[4/3]"} rounded-xl bg-muted`} />
            <div className="mt-2 h-3 w-3/4 rounded bg-muted" />
            <div className="mt-1.5 h-2.5 w-1/2 rounded bg-muted" />
          </div>
        ))}
      </div>
    </section>
  );
}