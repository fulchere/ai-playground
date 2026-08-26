"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LinkPreviewCard } from "@/components/embed/LinkPreviewCard";

export default function EmbedLinkPreviewPage() {
  const params = useSearchParams();
  const url = params.get("url") ?? "";
  const apiKey = params.get("apiKey") ?? "";
  const [data, setData] = useState<{
    title?: string;
    description?: string;
    image?: string;
    url: string;
  } | null>(null);

  useEffect(() => {
    if (!url) return;
    const headers: Record<string, string> = {};
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    fetch(`/api/v1/link-preview?url=${encodeURIComponent(url)}`, { headers })
      .then((r) => r.json())
      .then((json) => setData({ ...json, url }))
      .catch(() => setData({ url }));
  }, [url, apiKey]);

  if (!url) return <p className="p-4 text-sm text-muted">Missing url param</p>;
  if (!data) return <p className="p-4 text-sm text-muted">Loading…</p>;

  return (
    <div className="min-h-screen bg-background p-2">
      <LinkPreviewCard data={data} />
    </div>
  );
}
