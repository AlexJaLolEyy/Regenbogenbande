/** Pure scoring and mixing for "More like this". No database access here, so it is unit tested. */

export interface RecommendationCandidate {
  id: string;
  categoryId: string;
  /** Ids of the users taking part in the candidate. */
  participantIds: string[];
  views: number;
  createdAt: Date;
  /** The viewer has opened this item before. */
  seen?: boolean;
}

export interface ScoreContext {
  categoryId: string;
  participantIds: string[];
  /** Display names for the "With {name}" reason. */
  participantNames?: Record<string, string>;
  now?: Date;
}

export type Scored<T> = T & { score: number; reason: string };

const DAY_MS = 24 * 60 * 60 * 1000;
export const RECENT_DAYS = 30;
export const SEEN_FACTOR = 0.6;
export const MAX_SHARED_PARTICIPANTS = 3;

export function scoreRecommendations<T extends RecommendationCandidate>(
  candidates: T[],
  ctx: ScoreContext
): Scored<T>[] {
  const now = (ctx.now ?? new Date()).getTime();
  const wanted = new Set(ctx.participantIds);

  return candidates
    .map((candidate) => {
      const sameCategory = candidate.categoryId === ctx.categoryId;
      const shared = candidate.participantIds.filter((id) => wanted.has(id));
      const recent = now - candidate.createdAt.getTime() <= RECENT_DAYS * DAY_MS;

      let score = 0;
      if (sameCategory) score += 3;
      score += 2 * Math.min(shared.length, MAX_SHARED_PARTICIPANTS);
      if (recent) score += 1;
      score += 0.5 * Math.log10(Math.max(0, candidate.views) + 1);
      if (candidate.seen) score *= SEEN_FACTOR;

      let reason = "Popular";
      if (sameCategory) reason = "Same game";
      else if (shared.length > 0) {
        const name = ctx.participantNames?.[shared[0]];
        reason = name ? `With ${name}` : "Same people";
      }

      return { ...candidate, score, reason };
    })
    .sort((a, b) => b.score - a.score || b.createdAt.getTime() - a.createdAt.getTime());
}

/**
 * Picks `limit` items from a score-sorted list so roughly 2 of every 3 are unseen,
 * as long as enough unseen items exist. The result stays sorted by score.
 */
export function mixUnseen<T extends { seen?: boolean }>(sorted: T[], limit = 8): T[] {
  const unseen = sorted.filter((item) => !item.seen);
  const seen = sorted.filter((item) => item.seen);

  const unseenQuota = Math.round((limit * 2) / 3);
  const picked = new Set<T>(unseen.slice(0, unseenQuota));

  // Seen items fill their share of the slots.
  for (const item of seen) {
    if (picked.size >= limit || countSeen(picked) >= limit - unseenQuota) break;
    picked.add(item);
  }
  // Fill whatever is left with the best remaining items, seen or not.
  for (const item of sorted) {
    if (picked.size >= limit) break;
    picked.add(item);
  }

  return sorted.filter((item) => picked.has(item));
}

function countSeen<T extends { seen?: boolean }>(items: Set<T>): number {
  let n = 0;
  items.forEach((item) => {
    if (item.seen) n++;
  });
  return n;
}
