import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:flex-row sm:justify-between sm:px-6">
        <div>
          <p className="font-semibold">ForgeKit</p>
          <p className="mt-1 max-w-xs text-sm text-muted">
            Screenshots, PDFs, OG images, QR codes. One API key.
          </p>
        </div>
        <div className="flex gap-12 text-sm">
          <div className="flex flex-col gap-2">
            <span className="font-medium text-foreground">Product</span>
            <Link href="#pricing" className="text-muted hover:text-foreground">Pricing</Link>
            <Link href="/docs" className="text-muted hover:text-foreground">Documentation</Link>
            <Link href="/tools/screenshot" className="text-muted hover:text-foreground">Screenshot</Link>
            <Link href="/tools/pdf" className="text-muted hover:text-foreground">PDF</Link>
            <Link href="/tools/qr" className="text-muted hover:text-foreground">QR</Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium text-foreground">Guides</span>
            <Link href="/screenshots" className="text-muted hover:text-foreground">Screenshots</Link>
            <Link href="/pdf" className="text-muted hover:text-foreground">PDF</Link>
            <Link href="/qr-codes" className="text-muted hover:text-foreground">QR Codes</Link>
            <Link href="/comparisons" className="text-muted hover:text-foreground">Comparisons</Link>
            <Link href="/integrations" className="text-muted hover:text-foreground">Integrations</Link>
            <Link href="/best-api" className="text-muted hover:text-foreground">Best API</Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium text-foreground">Company</span>
            <a href="mailto:hello@useforgekit.dev" className="text-muted hover:text-foreground">Contact</a>
            <Link href="/privacy" className="text-muted hover:text-foreground">Privacy</Link>
            <Link href="/terms" className="text-muted hover:text-foreground">Terms</Link>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-6xl px-4 text-xs text-muted sm:px-6">
        © 2026 ForgeKit. All rights reserved.
      </div>
    </footer>
  );
}
