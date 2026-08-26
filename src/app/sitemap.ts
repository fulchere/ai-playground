import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "https://forgekit.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const tools = [
    "screenshot",
    "pdf",
    "og",
    "qr",
    "link-preview",
    "json-validator",
  ];

  return [
    { url: BASE, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/docs`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/signup`, changeFrequency: "monthly", priority: 0.7 },
    ...tools.map((tool) => ({
      url: `${BASE}/tools/${tool}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
