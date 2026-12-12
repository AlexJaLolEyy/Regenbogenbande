export const MASONRY_GAP = 16;
const MIN_RATIO = 0.5;
const MAX_RATIO = 2.4;
export const DEFAULT_RATIO = 4 / 3;

export interface MasonryMetrics {
  /** width / height of the picture */
  ratio: number;
  /** natural pixel width; a tile is never rendered wider than this */
  maxWidth: number;
}

export function clampRatio(width: number, height: number): number {
  return Math.min(MAX_RATIO, Math.max(MIN_RATIO, width / height));
}

export function columnCountFor(containerWidth: number): number {
  if (containerWidth >= 1280) return 5;
  if (containerWidth >= 1024) return 4;
  if (containerWidth >= 640) return 3;
  return 2;
}

export function columnWidthFor(containerWidth: number, columns: number, gap = MASONRY_GAP): number {
  return (containerWidth - gap * (columns - 1)) / columns;
}

/** Rendered tile width: the column width, but never above the image's own width. */
export function tileWidthFor(columnWidth: number, metrics: MasonryMetrics): number {
  return Math.min(columnWidth, metrics.maxWidth);
}

/** Rendered tile height including a fixed-height footer under the image. */
export function tileHeightFor(columnWidth: number, metrics: MasonryMetrics, footer = 0): number {
  return tileWidthFor(columnWidth, metrics) / metrics.ratio + footer;
}

/**
 * Distribute items over columns, always into the currently shortest one.
 * Items stay in source order, so pagination keeps a stable reading order.
 */
export function buildMasonryColumns<T>(
  items: T[],
  columns: number,
  columnWidth: number,
  metricsOf: (item: T) => MasonryMetrics,
  footer = 0,
  gap = MASONRY_GAP
): T[][] {
  if (columns < 1 || columnWidth <= 0) return [];
  const result: T[][] = Array.from({ length: columns }, () => []);
  const heights = new Array<number>(columns).fill(0);
  for (const item of items) {
    let target = 0;
    for (let i = 1; i < columns; i++) if (heights[i] < heights[target]) target = i;
    result[target].push(item);
    heights[target] += tileHeightFor(columnWidth, metricsOf(item), footer) + gap;
  }
  return result;
}
