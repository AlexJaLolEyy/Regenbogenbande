import bundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

function r2Patterns() {
  const patterns: NonNullable<NextConfig["images"]> extends { remotePatterns?: infer P }
    ? P
    : never = [{ protocol: "https", hostname: "*.r2.dev", pathname: "/**" }];

  try {
    const { hostname } = new URL(process.env.R2_PUBLIC_URL || "");
    if (hostname && !hostname.endsWith(".r2.dev")) {
      patterns.push({ protocol: "https", hostname, pathname: "/**" });
    }
  } catch {
    /* ignore invalid R2_PUBLIC_URL */
  }
  return patterns;
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  typedRoutes: true,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    proxyClientMaxBodySize: "500mb",
  },
  turbopack: {
    resolveExtensions: [".ts", ".tsx", ".js", ".jsx", ".css", ".json"],
  },
  images: {
    remotePatterns: [
      ...r2Patterns(),
      { protocol: "https", hostname: "api.dicebear.com", pathname: "/**" },
      { protocol: "https", hostname: "cdn.discordapp.com", pathname: "/**" },
      { protocol: "https", hostname: "**.medal.tv", pathname: "/**" },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);