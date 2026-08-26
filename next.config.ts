import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    turbopackFileSystemCacheForDev: true,
    turbopackFileSystemCacheForBuild: true,
    cachedNavigations: true,
    prefetchInlining: true,
  },
  cacheComponents: true,
  devIndicators: false,
  htmlLimitedBots: /Googlebot|GPTBot|ChatGPT-User|ClaudeBot|PerplexityBot|Applebot/i,
};

export default nextConfig;
