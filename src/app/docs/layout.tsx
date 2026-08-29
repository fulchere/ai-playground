import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "ForgeKit API Documentation",
  description:
    "API reference, MCP install snippets for Cursor and Claude Code, and interactive playgrounds for screenshots, PDFs, OG images, and QR codes.",
  path: "/docs",
});

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
