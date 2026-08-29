import Link from "next/link";

export function HeroStatic({ cursorDeeplink }: { cursorDeeplink: string }) {
  return (
    <>
      <h1 className="mt-4 text-4xl font-semibold tracking-[-0.02em] sm:text-5xl lg:text-[2.75rem] lg:leading-[1.1]">
        Give agents screenshots, PDFs, and OG images - one MCP server
      </h1>
      <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted">
        Remote MCP for Cursor and Claude Code. REST when you need it. Pay per call
        with x402 USDC on Base or use an API key - 250 free credits, no card required.{" "}
        <Link href="/docs" className="text-foreground underline-offset-4 hover:underline">
          Read the docs
        </Link>
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a
          href={cursorDeeplink}
          className="btn-primary pressable inline-flex rounded-md px-5 py-2.5 text-sm font-medium"
        >
          Add to Cursor
        </a>
        <Link
          href="/signup"
          className="pressable inline-flex rounded-md border border-border px-5 py-2.5 text-sm font-medium"
        >
          Get API key
        </Link>
      </div>
    </>
  );
}
