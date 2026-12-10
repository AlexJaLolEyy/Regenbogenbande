import { getSiteUrl } from "@/src/lib/site-url";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      disallow: ["/admin/", "/profile", "/api/", "/*/upload", "/*/edit", "/analytics"],
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}