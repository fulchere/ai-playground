import {
  buildSitemapXml,
  getShardedSegmentEntries,
  resolveSegmentUrl,
} from "@/lib/pseo/sitemap";

type Props = {
  params: Promise<{ segment: string }>;
};

export async function GET(_req: Request, { params }: Props) {
  const { segment: segmentParam } = await params;
  const resolved = resolveSegmentUrl(segmentParam);

  if (!resolved) {
    return new Response("Not found", { status: 404 });
  }

  const entries = await getShardedSegmentEntries(resolved.segment, resolved.shard);
  const xml = buildSitemapXml(entries);

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export function generateStaticParams() {
  return [
    { segment: "static.xml" },
    { segment: "hubs.xml" },
    { segment: "screenshots.xml" },
    { segment: "pdf-conversions.xml" },
    { segment: "qr-codes.xml" },
    { segment: "comparisons.xml" },
    { segment: "alternatives.xml" },
    { segment: "integrations.xml" },
    { segment: "best-api.xml" },
  ];
}
