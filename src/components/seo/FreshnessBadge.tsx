export function FreshnessBadge({
  date,
  label = "Last tested",
}: {
  date: string;
  label?: string;
}) {
  const formatted = new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 text-xs text-muted">
      <span className="h-1.5 w-1.5 rounded-full bg-green-500" aria-hidden="true" />
      {label}: {formatted}
    </span>
  );
}
