import {
  buildSitemapIndexXml,
  getAllSitemapChildPaths,
} from "@/lib/pseo/sitemap";

export async function GET() {
  const childPaths = await getAllSitemapChildPaths();
  const xml = buildSitemapIndexXml(childPaths);

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
