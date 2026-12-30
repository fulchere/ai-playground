import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";
import { HOMEPAGE_LINK_HEADER } from "./src/lib/discovery/link-headers";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig: NextConfig = {
  // @x402/next dynamically imports @x402/extensions/bazaar with webpackIgnore;
  // keep it external so the long-running next start server can resolve it at runtime.
  serverExternalPackages: ["@x402/extensions"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 2_678_400,
    localPatterns: [{ pathname: "/marketing/**", search: "" }],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.useforgekit.dev",
        pathname: "/marketing/**",
        search: "",
      },
      {
        protocol: "https",
        hostname: "cdn.useforgekit.dev",
        pathname: "/shots/**/display.webp",
        search: "",
      },
      {
        protocol: "https",
        hostname: "cdn.useforgekit.dev",
        pathname: "/shots/**/thumb.webp",
        search: "",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/:key.txt",
        destination: "/api/indexnow-key?key=:key",
      },
      // Child sitemaps must live at site root for Google directory scope.
      {
        source: "/sitemap-:segment((?!index)[^/]+)\\.xml",
        destination: "/api/sitemap-segment/:segment",
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/sitemaps/:segment.xml",
        destination: "/sitemap-:segment.xml",
        permanent: true,
      },
      {
        source: "/sitemap-screenshots.xml",
        destination: "/sitemap-screenshots-head.xml",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/",
        headers: [{ key: "Link", value: HOMEPAGE_LINK_HEADER }],
      },
      {
        // Cache separate HTML vs markdown variants (Accept negotiation)
        source: "/:path*",
        headers: [{ key: "Vary", value: "Accept" }],
      },
    ];
  },
  experimental: {
    turbopackFileSystemCacheForDev: true,
    turbopackFileSystemCacheForBuild: true,
    cachedNavigations: true,
    prefetchInlining: true,
    optimizePackageImports: ["lucide-react", "recharts"],
    staleTimes: {
      dynamic: 30,
      static: 300,
    },
  },
  partialPrefetching: true,
  cacheComponents: true,
  devIndicators: false,
  htmlLimitedBots: /Googlebot|GPTBot|ChatGPT-User|ClaudeBot|PerplexityBot|Applebot/i,
};

export default withBundleAnalyzer(nextConfig);
