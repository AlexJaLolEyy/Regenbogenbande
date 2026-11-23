import { prisma } from "@/src/lib/prisma"
import { unstable_cache } from "next/cache"

export interface HomeStats {
  media: number
  views: number
  members: number
  ratings: number
}

export interface HomeClip {
  id: string
  title: string
  thumbnailUrl: string
  createdAt: string
}

async function computeHomeStats(scope: "public" | "all"): Promise<HomeStats> {
  const pub = scope === "public" ? { isPublic: true } : {}
  const ratingWhere =
    scope === "public"
      ? { OR: [{ video: { isPublic: true } }, { picture: { isPublic: true } }, { quote: { isPublic: true } }] }
      : {}
  const [videos, pictures, quotes, vViews, pViews, qViews, members, ratings] = await Promise.all([
    prisma.video.count({ where: pub }),
    prisma.picture.count({ where: pub }),
    prisma.quote.count({ where: pub }),
    prisma.video.aggregate({ where: pub, _sum: { views: true } }),
    prisma.picture.aggregate({ where: pub, _sum: { views: true } }),
    prisma.quote.aggregate({ where: pub, _sum: { views: true } }),
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.rating.count({ where: ratingWhere }),
  ])
  return {
    media: videos + pictures + quotes,
    views: (vViews._sum.views ?? 0) + (pViews._sum.views ?? 0) + (qViews._sum.views ?? 0),
    members,
    ratings,
  }
}

/** Cached home counters (10 min, tag "analytics"). Guests must use the "public" scope. */
export const getHomeStats = (scope: "public" | "all"): Promise<HomeStats> =>
  unstable_cache(() => computeHomeStats(scope), ["home-stats", scope], { tags: ["analytics"], revalidate: 600 })()

/** Latest public clips, public for everyone (members included). Cached. */
export const getLatestPublicClips = unstable_cache(
  async (): Promise<HomeClip[]> => {
    const rows = await prisma.video.findMany({
      where: { isPublic: true },
      take: 4,
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, thumbnailUrl: true, createdAt: true },
    })
    return rows.map((r) => ({
      id: r.id,
      title: r.title || "",
      thumbnailUrl: r.thumbnailUrl || "",
      createdAt: r.createdAt.toISOString(),
    }))
  },
  ["home-latest-clips"],
  { tags: ["analytics", "videos"], revalidate: 600 }
)
