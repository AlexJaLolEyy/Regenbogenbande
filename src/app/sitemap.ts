import { prisma } from "@/src/lib/prisma";
import { getSiteUrl } from "@/src/lib/site-url";
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const staticRoutes: MetadataRoute.Sitemap = ["", "/videos", "/pictures", "/quotes"].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));

  const pub = { isPublic: true };
  const [videos, pictures, quotes] = await Promise.all([
    prisma.video.findMany({ where: pub, select: { id: true, updatedAt: true } }),
    prisma.picture.findMany({ where: pub, select: { id: true, updatedAt: true } }),
    prisma.quote.findMany({ where: pub, select: { id: true, updatedAt: true } }),
  ]);

  return [
    ...staticRoutes,
    ...videos.map((v) => ({
      url: `${base}/videos/${v.id}`,
      lastModified: v.updatedAt,
    })),
    ...pictures.map((p) => ({
      url: `${base}/pictures/${p.id}`,
      lastModified: p.updatedAt,
    })),
    ...quotes.map((q) => ({
      url: `${base}/quotes/${q.id}`,
      lastModified: q.updatedAt,
    })),
  ];
}