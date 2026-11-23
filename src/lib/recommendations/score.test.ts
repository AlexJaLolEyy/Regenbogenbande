import { describe, expect, it } from "vitest";
import { mixUnseen, scoreRecommendations, type RecommendationCandidate } from "./score";

const now = new Date("2026-06-01T00:00:00Z");
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

const base = (over: Partial<RecommendationCandidate> & { id: string }): RecommendationCandidate => ({
  categoryId: "other",
  participantIds: [],
  views: 0,
  createdAt: daysAgo(400),
  ...over,
});

const ctx = { categoryId: "game-a", participantIds: ["u1", "u2"], participantNames: { u1: "Alex", u2: "Sam" }, now };

describe("scoreRecommendations", () => {
  it("scores same category (+3), shared participants (+2 each, max 3), recency (+1) and views", () => {
    const [res] = scoreRecommendations(
      [base({ id: "a", categoryId: "game-a", participantIds: ["u1", "u2"], views: 99, createdAt: daysAgo(5) })],
      ctx
    );
    // 3 + 4 + 1 + 0.5 * log10(100)
    expect(res.score).toBeCloseTo(9, 5);
    expect(res.reason).toBe("Same game");
  });

  it("caps shared participants at 3", () => {
    const [res] = scoreRecommendations(
      [base({ id: "a", participantIds: ["u1", "u2", "u3", "u4", "u5"] })],
      { ...ctx, participantIds: ["u1", "u2", "u3", "u4", "u5"] }
    );
    expect(res.score).toBeCloseTo(6, 5);
  });

  it("multiplies seen items by 0.6 instead of removing them", () => {
    const [unseen, seen] = scoreRecommendations(
      [base({ id: "x", categoryId: "game-a" }), base({ id: "y", categoryId: "game-a", seen: true })],
      ctx
    );
    expect(unseen.id).toBe("x");
    expect(seen.score).toBeCloseTo(unseen.score * 0.6, 5);
  });

  it("explains the reason: same game, with a person, or popular", () => {
    const res = scoreRecommendations(
      [
        base({ id: "game", categoryId: "game-a" }),
        base({ id: "person", participantIds: ["u2"] }),
        base({ id: "pop", views: 500 }),
      ],
      ctx
    );
    const reasons = Object.fromEntries(res.map((r) => [r.id, r.reason]));
    expect(reasons).toEqual({ game: "Same game", person: "With Sam", pop: "Popular" });
  });

  it("sorts by score descending", () => {
    const res = scoreRecommendations(
      [base({ id: "low" }), base({ id: "high", categoryId: "game-a", participantIds: ["u1"] })],
      ctx
    );
    expect(res.map((r) => r.id)).toEqual(["high", "low"]);
  });
});

describe("mixUnseen", () => {
  const items = (spec: string) =>
    spec.split("").map((c, i) => ({ id: `${i}${c}`, seen: c === "s" }));

  it("returns about 2 of 3 unseen when enough exist", () => {
    const sorted = items("ssssssssuuuuuuuu"); // best-scored are all seen
    const mixed = mixUnseen(sorted, 8);
    expect(mixed).toHaveLength(8);
    expect(mixed.filter((m) => !m.seen)).toHaveLength(5);
  });

  it("falls back to seen items when there are not enough unseen", () => {
    const mixed = mixUnseen(items("sssuss"), 8);
    expect(mixed).toHaveLength(6);
  });

  it("keeps the score order", () => {
    const sorted = items("usuus");
    expect(mixUnseen(sorted, 4).map((m) => m.id)).toEqual(sorted.slice(0, 4).map((m) => m.id));
  });
});
