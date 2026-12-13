"use client";

import { Rating } from "@/src/lib/components/shared/rating";
import { ParticipantStack, Views } from "@/src/lib/components/ui/media-card";
import { DEFAULT_RATIO, clampRatio, type MasonryMetrics } from "@/src/lib/components/ui/masonry-layout";
import type { PictureListItem } from "@/src/lib/types/types";
import { relativeDate } from "@/src/lib/utils/format";
import Image from "next/image";
import Link from "next/link";

/** No footer under pictures any more: the title lives in the hover scrim. */
export const PICTURE_CARD_FOOTER = 0;
/** Pictures may be shown up to 1.5x their native width before they stay smaller than the column. */
const MAX_UPSCALE = 1.5;
/** Used when a picture has no stored size yet (older uploads). */
const FALLBACK_MAX_WIDTH = 800;

export function pictureMetrics(picture: Pick<PictureListItem, "width" | "height">): MasonryMetrics {
  if (picture.width && picture.height) {
    return { ratio: clampRatio(picture.width, picture.height), maxWidth: Math.round(picture.width * MAX_UPSCALE) };
  }
  return { ratio: DEFAULT_RATIO, maxWidth: FALLBACK_MAX_WIDTH };
}

export function MasonryPictureCard({
  picture,
  columnWidth,
  tileWidth,
  onOpen,
}: {
  picture: PictureListItem;
  columnWidth: number;
  tileWidth: number;
  /** Plain left click opens the lightbox; modified clicks still follow the link. */
  onOpen?: (tile: HTMLElement) => void;
}) {
  const { ratio } = pictureMetrics(picture);
  const src = picture.imageUrl || picture.thumbnailUrl || "/bg-1.jpg";
  const smallerThanColumn = tileWidth < columnWidth - 1;

  return (
    <div className={smallerThanColumn ? "flex justify-center rounded-lg bg-default" : undefined}>
      <Link
        href={`/pictures/${picture.id}`}
        data-picture-id={picture.id}
        onClick={(e) => {
          if (!onOpen || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          onOpen(e.currentTarget);
        }}
        className="group relative block overflow-hidden rounded-lg bg-card focus-visible:outline-2 outline-theme-accent"
        style={{ width: tileWidth }}
      >
        <div className="relative overflow-hidden bg-default" style={{ aspectRatio: ratio }}>
          <Image
            src={src}
            alt={picture.title || "Picture"}
            fill
            quality={85}
            sizes={`${Math.ceil(tileWidth)}px`}
            className="object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent opacity-0 transition-opacity duration-150 group-hover:opacity-100 [@media(hover:none)]:opacity-100" />
          <div className="absolute inset-0 flex flex-col justify-end gap-2 p-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
            <div className="flex items-center justify-between gap-2">
              <h2 className="min-w-0 truncate text-title-sm font-semibold text-white" title={picture.title}>
                {picture.title || "Untitled"}
              </h2>
              <Rating value={picture.averageRating} />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-caption tabular-nums text-white/90">
              {picture.category?.name && <span className="truncate">{picture.category.name}</span>}
              <Views count={picture.views} />
              <span>{relativeDate(picture.createdAt)}</span>
            </div>
            {picture.participants?.length > 0 && <ParticipantStack participants={picture.participants} max={4} />}
          </div>
        </div>
      </Link>
    </div>
  );
}
