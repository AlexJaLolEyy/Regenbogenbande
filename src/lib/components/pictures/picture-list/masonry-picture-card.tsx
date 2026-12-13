"use client";

import { Rating } from "@/src/lib/components/shared/rating";
import { CategoryBadge } from "@/src/lib/components/ui/category-badge";
import { ParticipantStack, Views } from "@/src/lib/components/ui/media-card";
import { DEFAULT_RATIO, clampRatio, type MasonryMetrics } from "@/src/lib/components/ui/masonry-layout";
import type { PictureListItem } from "@/src/lib/types/types";
import { relativeDate } from "@/src/lib/utils/format";
import Image from "next/image";
import Link from "next/link";

/** Height of the title row under each picture; the masonry layout reserves it. */
export const PICTURE_CARD_FOOTER = 40;
/** Used when a picture has no stored size yet (older uploads). */
const FALLBACK_MAX_WIDTH = 800;

export function pictureMetrics(picture: Pick<PictureListItem, "width" | "height">): MasonryMetrics {
  if (picture.width && picture.height) {
    return { ratio: clampRatio(picture.width, picture.height), maxWidth: picture.width };
  }
  return { ratio: DEFAULT_RATIO, maxWidth: FALLBACK_MAX_WIDTH };
}

export function MasonryPictureCard({
  picture,
  columnWidth,
  tileWidth,
}: {
  picture: PictureListItem;
  columnWidth: number;
  tileWidth: number;
}) {
  const { ratio } = pictureMetrics(picture);
  const src = picture.imageUrl || picture.thumbnailUrl || "/bg-1.jpg";
  const smallerThanColumn = tileWidth < columnWidth - 1;

  return (
    <div className={smallerThanColumn ? "flex justify-center rounded-lg bg-default" : undefined}>
      <Link
        href={`/pictures/${picture.id}`}
        className="group relative block overflow-hidden rounded-lg border border-border bg-card focus-visible:outline-2 outline-theme-accent"
        style={{ width: tileWidth }}
      >
        <div className="relative overflow-hidden bg-default" style={{ aspectRatio: ratio }}>
          <Image
            src={src}
            alt={picture.title || "Picture"}
            fill
            quality={85}
            sizes={`${Math.ceil(tileWidth)}px`}
            className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent opacity-0 transition-opacity duration-150 group-hover:opacity-100 [@media(hover:none)]:opacity-100" />
          <div className="absolute inset-0 flex flex-col justify-end gap-2 p-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
            {picture.category?.name && <CategoryBadge category={picture.category} overlay className="self-start" />}
            <div className="flex flex-wrap items-center gap-2 text-caption text-white/90">
              <Views count={picture.views} />
              <span>{relativeDate(picture.createdAt)}</span>
            </div>
            {picture.participants?.length > 0 && <ParticipantStack participants={picture.participants} max={4} />}
          </div>
        </div>
        <h3
          className="flex items-center justify-between gap-2 px-3 text-xs"
          style={{ height: PICTURE_CARD_FOOTER }}
        >
          <span className="min-w-0 truncate font-medium text-foreground" title={picture.title}>
            {picture.title || "Untitled"}
          </span>
          <Rating value={picture.averageRating} />
        </h3>
      </Link>
    </div>
  );
}
