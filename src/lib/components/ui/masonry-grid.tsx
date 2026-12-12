"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  buildMasonryColumns,
  columnCountFor,
  columnWidthFor,
  MASONRY_GAP,
  type MasonryMetrics,
} from "./masonry-layout";

interface MasonryGridProps<T> {
  items: T[];
  getKey: (item: T) => string;
  metricsOf: (item: T) => MasonryMetrics;
  /** Height of the fixed footer rendered under each image, in px. */
  footer?: number;
  /** Receives the slot width (a full column) and the tile width (never above the image's own width). */
  renderItem: (item: T, size: { columnWidth: number; tileWidth: number }) => ReactNode;
}

/** Pinterest-style columns: fixed column width, natural aspect ratios, shortest column first. */
export function MasonryGrid<T>({ items, getKey, metricsOf, footer = 0, renderItem }: MasonryGridProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const columns = columnCountFor(width);
  const columnWidth = columnWidthFor(width, columns);
  const layout = useMemo(
    () => buildMasonryColumns(items, columns, columnWidth, metricsOf, footer),
    [items, columns, columnWidth, metricsOf, footer]
  );

  return (
    <div ref={ref} className="flex w-full items-start" style={{ gap: MASONRY_GAP }}>
      {layout.map((column, index) => (
        <div key={index} className="flex min-w-0 flex-1 flex-col" style={{ gap: MASONRY_GAP }}>
          {column.map((item) => {
            const metrics = metricsOf(item);
            return (
              <div key={getKey(item)}>
                {renderItem(item, { columnWidth, tileWidth: Math.min(columnWidth, metrics.maxWidth) })}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
