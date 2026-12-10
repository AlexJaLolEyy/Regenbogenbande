import { prisma } from "@/src/lib/prisma"
import { cacheLife, cacheTag } from "next/cache"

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

export async function getHomeStats(scope: "public" | "all"): Promise<HomeStats> {
  "use cache"
  cacheLife("minutes")
  cacheTag("analytics")
  cacheTag("home-stats")
  return computeHomeStats(scope)
}

/** Public video + picture thumbnails for the home memory-field hero (deduped). */
export async function getPublicHeroThumbnails(): Promise<string[]> {
  "use cache"
  cacheLife("minutes")
  cacheTag("videos")
  cacheTag("pictures")
  cacheTag("analytics")
  const [videos, pictures] = await Promise.all([
    prisma.video.findMany({
      where: { isPublic: true, thumbnailUrl: { not: "" } },
      take: 12,
      orderBy: { createdAt: "desc" },
      select: { thumbnailUrl: true },
    }),
    prisma.picture.findMany({
      where: { isPublic: true, thumbnailUrl: { not: "" } },
      take: 12,
      orderBy: { createdAt: "desc" },
      select: { thumbnailUrl: true },
    }),
  ])
  const seen = new Set<string>()
  const urls: string[] = []
  for (const row of [...videos, ...pictures]) {
    if (!seen.has(row.thumbnailUrl)) {
      seen.add(row.thumbnailUrl)
      urls.push(row.thumbnailUrl)
    }
  }
  return urls
}

export async function getLatestPublicClips(): Promise<HomeClip[]> {
  "use cache"
  cacheLife("minutes")
  cacheTag("analytics")
  cacheTag("videos")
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
}