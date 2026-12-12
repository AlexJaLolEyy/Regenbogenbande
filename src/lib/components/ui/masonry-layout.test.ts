import { describe, expect, it } from "vitest";
import { buildMasonryColumns, clampRatio, columnCountFor, columnWidthFor, tileWidthFor } from "./masonry-layout";

const wide = { ratio: 2, maxWidth: 4000 };
const tall = { ratio: 0.5, maxWidth: 4000 };

describe("masonry layout", () => {
  it("picks 2 to 5 columns by container width", () => {
    expect(columnCountFor(400)).toBe(2);
    expect(columnCountFor(700)).toBe(3);
    expect(columnCountFor(1100)).toBe(4);
    expect(columnCountFor(1400)).toBe(5);
  });

  it("clamps extreme ratios", () => {
    expect(clampRatio(1000, 100)).toBe(2.4);
    expect(clampRatio(100, 1000)).toBe(0.5);
  });

  it("never upscales a small image", () => {
    const col = columnWidthFor(1200, 4);
    expect(tileWidthFor(col, { ratio: 1, maxWidth: 120 })).toBe(120);
    expect(tileWidthFor(col, wide)).toBe(col);
  });

  it("puts each item in the shortest column and keeps source order", () => {
    const items = [tall, wide, wide, wide];
    const cols = buildMasonryColumns(items, 2, 300, (m) => m);
    expect(cols[0]).toEqual([tall]);
    expect(cols[1]).toEqual([wide, wide, wide]);
  });

  it("returns nothing before the container is measured", () => {
    expect(buildMasonryColumns([wide], 2, 0, (m) => m)).toEqual([]);
  });
});
