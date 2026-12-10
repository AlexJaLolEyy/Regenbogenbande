"use client";

import type { PictureListItem } from "@/src/lib/types/types";
import { useEffect, useMemo, useRef, useState } from "react";
import { JustifiedPictureCard } from "./justified-picture-card";

const GAP = 12;
const TARGET_ROW_HEIGHT = 240;
const MAX_ROW_HEIGHT = 300;
const MIN_RATIO = 0.66;
const MAX_RATIO = 1.9;

export function clampRatio(width: number, height: number): number {
  const raw = width / height;
  return Math.min(MAX_RATIO, Math.max(MIN_RATIO, raw));
}

export function maxItemsPerRow(containerWidth: number): number {
  if (containerWidth >= 1280) return 5;
  if (containerWidth >= 1024) return 4;
  if (containerWidth >= 640) return 3;
  return 2;
}

interface LayoutRow {
  height: number;
  items: { picture: PictureListItem; width: number }[];
}

/** Layout rows with capped height and max items per row. */
export function buildJustifiedRows(
  pictures: PictureListItem[],
  containerWidth: number,
  ratioFor: (p: PictureListItem) => number,
  gap = GAP
): LayoutRow[] {
  if (!containerWidth || pictures.length === 0) return [];

  const maxPerRow = maxItemsPerRow(containerWidth);
  const rows: LayoutRow[] = [];
  let bucket: PictureListItem[] = [];
  let sumRatios = 0;

  const flush = (forceHeight?: number) => {
    if (bucket.length === 0) return;
    const gaps = gap * (bucket.length - 1);
    const avail = containerWidth - gaps;
    let rowHeight =
      forceHeight ??
      Math.min(MAX_ROW_HEIGHT, Math.max(TARGET_ROW_HEIGHT * 0.85, avail / sumRatios));
    rowHeight = Math.min(MAX_ROW_HEIGHT, rowHeight);
    const items = bucket.map((picture) => {
      const r = ratioFor(picture);
      return { picture, width: r * rowHeight };
    });
    rows.push({ height: rowHeight, items });
    bucket = [];
    sumRatios = 0;
  };

  for (const picture of pictures) {
    const r = ratioFor(picture);
    bucket.push(picture);
    sumRatios += r;
    const gaps = gap * (bucket.length - 1);
    const avail = containerWidth - gaps;
    const filled = sumRatios * TARGET_ROW_HEIGHT >= avail;
    if (bucket.length >= maxPerRow || filled) {
      flush();
    }
  }
  flush(TARGET_ROW_HEIGHT);

  return rows;
}

export function JustifiedGrid({ pictures }: { pictures: PictureListItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [ratioOverrides, setRatioOverrides] = useState<Record<string, number>>({});

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ratioFor = (picture: PictureListItem) => {
    if (picture.width && picture.height) return clampRatio(picture.width, picture.height);
    if (ratioOverrides[picture.id]) return ratioOverrides[picture.id];
    return 4 / 3;
  };

  const rows = useMemo(
    () => buildJustifiedRows(pictures, width, ratioFor),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ratioOverrides drives ratioFor
    [pictures, width, ratioOverrides]
  );

  const registerRatio = (id: string, w: number, h: number) => {
    const r = clampRatio(w, h);
    setRatioOverrides((prev) => (prev[id] === r ? prev : { ...prev, [id]: r }));
  };

  return (
    <div ref={ref} className="flex w-full flex-col" style={{ gap: GAP }}>
      {rows.map((row, ri) => (
        <div key={ri} className="flex" style={{ gap: GAP }}>
          {row.items.map(({ picture, width: w }) => (
            <div key={picture.id} className="relative">
              {!picture.width && !picture.height && !ratioOverrides[picture.id] && (
                <RatioProbe
                  src={picture.imageUrl || picture.thumbnailUrl}
                  onSize={(nw, nh) => registerRatio(picture.id, nw, nh)}
                />
              )}
              <JustifiedPictureCard picture={picture} width={w} height={row.height} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function RatioProbe({ src, onSize }: { src: string; onSize: (w: number, h: number) => void }) {
  return (
    <img
      src={src}
      alt=""
      className="pointer-events-none absolute h-0 w-0 opacity-0"
      onLoad={(e) => {
        const img = e.currentTarget;
        if (img.naturalWidth && img.naturalHeight) onSize(img.naturalWidth, img.naturalHeight);
      }}
    />
  );
}