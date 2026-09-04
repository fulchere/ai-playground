import Link from "next/link";

const FOOTER_LINK =
  "text-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm";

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
        <div className="flex flex-col gap-8 text-sm sm:flex-row sm:gap-12">
          <div className="flex flex-col gap-2">
            <span className="font-medium text-foreground">Product</span>
            <Link href="/#pricing" className={FOOTER_LINK}>Pricing</Link>
            <Link href="/docs" className={FOOTER_LINK}>Documentation</Link>
            <Link href="/tools/screenshot" className={FOOTER_LINK}>Screenshot</Link>
            <Link href="/tools/pdf" className={FOOTER_LINK}>PDF</Link>
            <Link href="/tools/og" className={FOOTER_LINK}>OG Image</Link>
            <Link href="/tools/qr" className={FOOTER_LINK}>QR</Link>
            <Link href="/tools/link-preview" className={FOOTER_LINK}>Link Preview</Link>
            <Link href="/tools/json-validator" className={FOOTER_LINK}>JSON Validator</Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium text-foreground">Guides</span>
            <Link href="/screenshots" className={FOOTER_LINK}>Screenshots</Link>
            <Link href="/pdf" className={FOOTER_LINK}>PDF</Link>
            <Link href="/qr-codes" className={FOOTER_LINK}>QR Codes</Link>
            <Link href="/comparisons" className={FOOTER_LINK}>Comparisons</Link>
            <Link href="/alternatives" className={FOOTER_LINK}>Alternatives</Link>
            <Link href="/integrations" className={FOOTER_LINK}>Integrations</Link>
            <Link href="/best-api" className={FOOTER_LINK}>Best API</Link>
            <Link href="/workflows" className={FOOTER_LINK}>Workflows</Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium text-foreground">Company</span>
            <a href="mailto:hello@useforgekit.dev" className={FOOTER_LINK}>Contact</a>
            <Link href="/privacy" className={FOOTER_LINK}>Privacy</Link>
            <Link href="/terms" className={FOOTER_LINK}>Terms</Link>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-6xl px-4 text-xs text-muted sm:px-6">
        <p>© 2026 ForgeKit. All rights reserved.</p>
        <p className="mt-1">San Francisco, CA</p>
      </div>
    </footer>
  );
}
