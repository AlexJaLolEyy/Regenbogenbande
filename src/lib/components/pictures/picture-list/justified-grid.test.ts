import type { PictureListItem } from "@/src/lib/types/types";
import { describe, expect, it } from "vitest";
import { buildJustifiedRows, clampRatio } from "./justified-grid";

function pic(width: number, height: number): PictureListItem {
  return {
    id: "p1",
    title: "Test",
    imageUrl: "/x.jpg",
    thumbnailUrl: "/t.jpg",
    width,
    height,
    views: 0,
    averageRating: 0,
    createdAt: new Date(),
    uploadedAt: new Date(),
    uploadedBy: { id: "u1", username: "u", profilePicture: null, status: "ACTIVE" },
    participants: [],
    category: { id: "c1", name: "Cat", iconUrl: null },
    isPublic: true,
  };
}

describe("clampRatio", () => {
  it("clamps extreme aspect ratios", () => {
    expect(clampRatio(100, 200)).toBe(0.66);
    expect(clampRatio(2000, 100)).toBe(1.9);
  });
});

describe("buildJustifiedRows", () => {
  it("fits a single wide image within a narrow container", () => {
    const containerWidth = 360;
    const ratio = clampRatio(16, 9);
    const rows = buildJustifiedRows([pic(16, 9)], containerWidth, () => ratio);
    expect(rows).toHaveLength(1);
    const totalWidth = rows[0].items.reduce((sum, item) => sum + item.width, 0);
    expect(totalWidth).toBeLessThanOrEqual(containerWidth);
    expect(rows[0].height).toBeLessThanOrEqual(300);
  });
});