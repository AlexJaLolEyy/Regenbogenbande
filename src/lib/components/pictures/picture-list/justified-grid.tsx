"use client";

import { cn } from "@/src/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PictureListItem } from "@/src/lib/types/types";

const GAP = 12;
const TARGET_ROW_HEIGHT = 220;

interface Row {
    items: { picture: PictureListItem; width: number }[];
    height: number;
}

/** Pure row computation: fill each row to the container width, keep ratios (no crop). */
export function computeJustifiedRows(ratios: number[], width: number, target = TARGET_ROW_HEIGHT, gap = GAP): { indices: number[]; widths: number[]; height: number }[] {
    const rows: { indices: number[]; widths: number[]; height: number }[] = [];
    let cur: number[] = [];
    let sum = 0;
    const flush = (full: boolean) => {
        if (!cur.length) return;
        const avail = width - gap * (cur.length - 1);
        const h = full || sum * target > avail * 0.7 ? Math.min(avail / sum, target * 1.6) : target;
        rows.push({ indices: cur, widths: cur.map((i) => ratios[i] * h), height: h });
        cur = [];
        sum = 0;
    };
    ratios.forEach((r, i) => {
        cur.push(i);
        sum += r;
        const avail = width - gap * (cur.length - 1);
        if (sum * target >= avail) flush(true);
    });
    flush(false);
    return rows;
}

/** Justified picture grid (A/B candidate): rows of equal height, original aspect ratios. */
export function JustifiedGrid({ pictures }: { pictures: PictureListItem[] }) {
    const ref = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    const [ratios, setRatios] = useState<Record<string, number>>({});

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const rows: Row[] = useMemo(() => {
        if (!width) return [];
        const list = pictures.map((p) => ratios[p.id] ?? 4 / 3);
        return computeJustifiedRows(list, width).map((r) => ({
            height: r.height,
            items: r.indices.map((i, k) => ({ picture: pictures[i], width: r.widths[k] })),
        }));
    }, [pictures, ratios, width]);

    return (
        <div ref={ref} className="flex w-full flex-col" style={{ gap: GAP }}>
            {rows.map((row, ri) => (
                <div key={ri} className="flex" style={{ gap: GAP, height: row.height }}>
                    {row.items.map(({ picture, width: w }) => (
                        <Link
                            key={picture.id}
                            href={`/pictures/${picture.id}`}
                            title={picture.title}
                            className={cn(
                                "group relative block shrink-0 overflow-hidden rounded-xl border border-border bg-muted focus-visible:outline-2 outline-theme-accent"
                            )}
                            style={{ width: w, height: row.height }}
                        >
                            <Image
                                src={picture.thumbnailUrl || "/bg-1.jpg"}
                                alt={picture.title || "Picture"}
                                fill
                                sizes={`${Math.ceil(w)}px`}
                                className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                                onLoad={(e) => {
                                    const img = e.currentTarget;
                                    if (!img.naturalWidth || !img.naturalHeight) return;
                                    const r = img.naturalWidth / img.naturalHeight;
                                    setRatios((prev) => (prev[picture.id] === r ? prev : { ...prev, [picture.id]: r }));
                                }}
                            />
                            <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                                {picture.title || "Untitled"}
                            </span>
                        </Link>
                    ))}
                </div>
            ))}
        </div>
    );
}
