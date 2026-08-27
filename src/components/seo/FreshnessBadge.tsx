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
    <span className="font-mono text-xs text-muted">
      {label}: {formatted}
    </span>
  );
}
