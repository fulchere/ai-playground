"use client";

type LinkPreviewData = {
  title?: string;
  description?: string;
  image?: string;
  url: string;
};

export function LinkPreviewCard({ data, showBadge = true }: { data: LinkPreviewData; showBadge?: boolean }) {
  return (
    <article className="max-w-md overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      {data.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={data.image} alt="" className="h-40 w-full object-cover" />
      ) : null}
      <div className="p-4">
        <h3 className="font-semibold line-clamp-2">{data.title ?? data.url}</h3>
        {data.description ? (
          <p className="mt-1 text-sm text-muted line-clamp-2">{data.description}</p>
        ) : null}
        <p className="mt-2 truncate font-mono text-xs text-muted">{data.url}</p>
        {showBadge ? (
          <p className="mt-3 text-[10px] text-muted">Powered by ForgeKit</p>
        ) : null}
      </div>
    </article>
  );
}
