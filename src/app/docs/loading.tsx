export default function DocsLoading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="h-9 w-64 animate-pulse rounded bg-border/50" />
      <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded bg-border/40" />
      <div className="mt-8 flex gap-4">
        <div className="h-10 w-36 animate-pulse rounded-lg bg-border/40" />
        <div className="h-10 w-24 animate-pulse rounded-lg bg-border/40" />
      </div>
      <div className="mt-12 space-y-6">
        <div className="h-6 w-32 animate-pulse rounded bg-border/50" />
        <div className="h-32 animate-pulse rounded-lg border border-border bg-card/30" />
        <div className="h-48 animate-pulse rounded-lg border border-border bg-card/30" />
      </div>
    </div>
  );
}
