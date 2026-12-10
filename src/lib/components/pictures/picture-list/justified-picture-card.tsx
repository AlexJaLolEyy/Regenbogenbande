"use client";

import { CategoryBadge } from "@/src/lib/components/ui/category-badge";
import { Rating } from "@/src/lib/components/shared/rating";
import { ParticipantStack, Views } from "@/src/lib/components/ui/media-card";
import { relativeDate } from "@/src/lib/utils/format";
import type { PictureListItem } from "@/src/lib/types/types";
import { cn } from "@/src/lib/utils";
import Image from "next/image";
import Link from "next/link";

export function JustifiedPictureCard({
  picture,
  width,
  height,
}: {
  picture: PictureListItem;
  width: number;
  height: number;
}) {
  const src = picture.thumbnailUrl || picture.imageUrl || "/bg-1.jpg";
  const pixelW = Math.ceil(width);

  return (
    <Link
      href={`/pictures/${picture.id}`}
      className={cn(
        "group relative flex shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-card focus-visible:outline-2 outline-theme-accent"
      )}
      style={{ width, height: height + 40 }}
    >
      <div className="relative overflow-hidden bg-black" style={{ height }}>
        <Image
          src={src}
          alt={picture.title || "Picture"}
          fill
          sizes={`${pixelW}px`}
          className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent opacity-0 transition-opacity duration-150 group-hover:opacity-100 [@media(hover:none)]:opacity-100" />
        <div className="absolute inset-0 flex flex-col justify-end gap-2 p-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
          {picture.category?.name && <CategoryBadge category={picture.category} overlay className="self-start" />}
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/90">
            <Views count={picture.views} />
            <span>{relativeDate(picture.createdAt)}</span>
          </div>
          {picture.participants?.length > 0 && <ParticipantStack participants={picture.participants} max={4} />}
        </div>
      </div>
      <LabelBar picture={picture} />
    </Link>
  );
}

function LabelBar({ picture }: { picture: PictureListItem }) {
  return (
    <h3 className="flex h-10 items-center justify-between gap-2 px-3 text-xs">
      <span className="min-w-0 truncate font-medium text-foreground" title={picture.title}>
        {picture.title || "Untitled"}
      </span>
      <Rating value={picture.averageRating} />
    </h3>
  );
}