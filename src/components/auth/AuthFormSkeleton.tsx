export function AuthFormSkeleton() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 sm:px-6" aria-hidden>
      <div className="border border-border bg-card p-6 sm:p-8">
        <div className="h-7 w-48 animate-pulse rounded bg-border/60" />
        <div className="mt-3 h-4 w-full max-w-xs animate-pulse rounded bg-border/40" />
        <div className="mt-8">
          <div className="h-4 w-12 animate-pulse rounded bg-border/60" />
          <div className="mt-1.5 h-10 w-full animate-pulse rounded-md bg-border/40" />
        </div>
        <div className="mt-4 h-10 w-full animate-pulse rounded-md bg-border/50" />
        <div className="my-6 h-px w-full animate-pulse bg-border/40" />
        <div className="h-10 w-full animate-pulse rounded-md bg-border/40" />
        <div className="mt-6 mx-auto h-4 w-40 animate-pulse rounded bg-border/40" />
      </div>
    </div>
  );
}
