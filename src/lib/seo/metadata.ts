import { createHash } from "crypto";
import type { Metadata } from "next";
import { APP_URL, SITE_NAME } from "./constants";

export type PageMetaInput = {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  noIndex?: boolean;
  /** Draft pages: noindex but allow follow for discovery QA */
  draftNoIndex?: boolean;
};

export function buildMetadata(input: PageMetaInput): Metadata {
  const url = `${APP_URL}${input.path}`;
  const robots = input.draftNoIndex
    ? { index: false, follow: true }
    : input.noIndex
      ? { index: false, follow: false }
      : undefined;
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    robots,
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: SITE_NAME,
      type: "website",
      ...(input.ogImage ? { images: [{ url: input.ogImage }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
    },
  };
}

export function contentHash(content: string): string {
  return createHash("sha256").update(content).digest("hex").slice(0, 16);
}

export function hashToLastmod(hash: string): string {
  const year = 2026;
  const month = (parseInt(hash.slice(0, 2), 16) % 12) + 1;
  const day = (parseInt(hash.slice(2, 4), 16) % 28) + 1;
  const generated = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const today = new Date().toISOString().slice(0, 10);
  return generated > today ? today : generated;
}

export function countWords(html: string): number {
  return html
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}
