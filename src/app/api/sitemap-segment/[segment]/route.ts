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
  if (entries.length === 0) {
    return new Response("Not found", { status: 404 });
  }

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
    { segment: "commercial" },
    { segment: "static" },
    { segment: "hubs" },
    { segment: "screenshots-head" },
    { segment: "pdf-conversions" },
    { segment: "qr-codes" },
    { segment: "comparisons" },
    { segment: "alternatives" },
    { segment: "integrations" },
    { segment: "best-api" },
    { segment: "workflows" },
  ];
}
