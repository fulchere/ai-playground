import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";
  const sharedDisallow = ["/api/", "/dashboard", "/auth/"];
  const contentSignal = {
    "Content-Signal": "ai-train=yes, search=yes, ai-input=yes",
  };

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: sharedDisallow,
        other: contentSignal,
      },
      {
        userAgent: ["GPTBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot"],
        allow: "/",
        disallow: sharedDisallow,
        other: contentSignal,
      },
      {
        userAgent: [
          "OAI-SearchBot",
          "Claude-SearchBot",
          "PerplexityBot",
          "bingbot",
          "Googlebot",
          "Google-Extended",
          "Amzn-SearchBot",
          "Applebot",
          "DuckAssistBot",
        ],
        allow: "/",
        disallow: sharedDisallow,
        other: contentSignal,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
