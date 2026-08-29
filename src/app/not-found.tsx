import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-sm text-muted">
        The page you requested does not exist or may have moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="btn-primary pressable rounded-md px-4 py-2 text-sm font-medium"
        >
          Home
        </Link>
        <Link
          href="/docs"
          className="rounded-md border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-card"
        >
          API docs
        </Link>
      </div>
    </div>
  );
}
