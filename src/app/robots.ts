import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/dashboard", "/auth/"],
        other: {
          "Content-Signal": "ai-train=yes, search=yes, ai-input=yes",
        },
      },
      {
        userAgent: ["GPTBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Googlebot"],
        allow: "/",
        disallow: ["/api/", "/dashboard", "/auth/"],
        other: {
          "Content-Signal": "ai-train=yes, search=yes, ai-input=yes",
        },
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
