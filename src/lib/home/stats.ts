import type { Route } from "next"
import { asRoute } from "@/src/lib/routes"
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

export interface HomeMemory {
  id: string
  kind: "video" | "picture"
  title: string
  thumbnailUrl: string
  href: Route
}

export interface OnThisDayItem extends HomeMemory {
  /** Year the moment happened. */
  year: number
}

/** A calm, mixed selection of public videos and pictures for the home page grid. */
export async function getPublicMemories(): Promise<HomeMemory[]> {
  "use cache"
  cacheLife("minutes")
  cacheTag("videos")
  cacheTag("pictures")
  const [videos, pictures] = await Promise.all([
    prisma.video.findMany({
      where: { isPublic: true, thumbnailUrl: { not: "" } },
      take: 6,
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, thumbnailUrl: true },
    }),
    prisma.picture.findMany({
      where: { isPublic: true, thumbnailUrl: { not: "" } },
      take: 6,
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, thumbnailUrl: true },
    }),
  ])
  const out: HomeMemory[] = []
  // Interleave so the grid mixes clips and pictures.
  for (let i = 0; i < Math.max(videos.length, pictures.length); i++) {
    const v = videos[i]
    const p = pictures[i]
    if (v) out.push({ id: v.id, kind: "video", title: v.title, thumbnailUrl: v.thumbnailUrl, href: asRoute(`/videos/${v.id}`) })
    if (p) out.push({ id: p.id, kind: "picture", title: p.title, thumbnailUrl: p.thumbnailUrl, href: asRoute(`/pictures/${p.id}`) })
  }
  return out
}

/** Public videos and pictures whose moment happened on today's day and month in an earlier year. */
export async function getOnThisDay(month: number, day: number, currentYear: number): Promise<OnThisDayItem[]> {
  "use cache"
  cacheLife("hours")
  cacheTag("videos")
  cacheTag("pictures")
  const [videos, pictures] = await Promise.all([
    prisma.$queryRaw<{ id: string; title: string; thumbnailUrl: string; year: number }[]>`
      SELECT id, title, "thumbnailUrl", EXTRACT(YEAR FROM "createdAt")::int AS year
      FROM videos
      WHERE "isPublic" = true AND "thumbnailUrl" <> ''
        AND EXTRACT(MONTH FROM "createdAt")::int = ${month}
        AND EXTRACT(DAY FROM "createdAt")::int = ${day}
        AND EXTRACT(YEAR FROM "createdAt")::int < ${currentYear}
      ORDER BY "createdAt" DESC LIMIT 6`,
    prisma.$queryRaw<{ id: string; title: string; thumbnailUrl: string; year: number }[]>`
      SELECT id, title, "thumbnailUrl", EXTRACT(YEAR FROM "createdAt")::int AS year
      FROM pictures
      WHERE "isPublic" = true AND "thumbnailUrl" <> ''
        AND EXTRACT(MONTH FROM "createdAt")::int = ${month}
        AND EXTRACT(DAY FROM "createdAt")::int = ${day}
        AND EXTRACT(YEAR FROM "createdAt")::int < ${currentYear}
      ORDER BY "createdAt" DESC LIMIT 6`,
  ])
  return [
    ...videos.map((v) => ({ id: v.id, kind: "video" as const, title: v.title, thumbnailUrl: v.thumbnailUrl, href: asRoute(`/videos/${v.id}`), year: v.year })),
    ...pictures.map((p) => ({ id: p.id, kind: "picture" as const, title: p.title, thumbnailUrl: p.thumbnailUrl, href: asRoute(`/pictures/${p.id}`), year: p.year })),
  ]
    .sort((x, y) => y.year - x.year)
    .slice(0, 6)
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