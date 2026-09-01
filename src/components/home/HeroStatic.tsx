import Link from "next/link";
import { SIGNUP_CREDITS_LINE, PAYG_HEADLINE } from "@/lib/marketing/billing-copy";

export function HeroStatic({ cursorDeeplink }: { cursorDeeplink: string }) {
  return (
    <>
      <h1 className="mt-4 text-4xl font-semibold tracking-[-0.02em] sm:text-5xl lg:text-[2.75rem] lg:leading-[1.1]">
        Screenshot and PDF API without Puppeteer
      </h1>
      <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted">
        Managed screenshots, PDFs, OG images, and link previews. REST + OpenAPI, or
        MCP for Cursor and Claude Code. {PAYG_HEADLINE} {SIGNUP_CREDITS_LINE}{" "}
        <Link href="/docs" className="text-foreground underline-offset-4 hover:underline">
          Read the docs
        </Link>
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <a
          href={cursorDeeplink}
          className="btn-primary pressable inline-flex rounded-md px-5 py-2.5 text-sm font-medium"
        >
          Add to Cursor
        </a>
        <Link
          href="/signup"
          className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
        >
          Get API key
        </Link>
      </div>
    </>
  );
}
