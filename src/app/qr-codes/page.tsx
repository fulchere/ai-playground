import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { HubRelatedLinks } from "@/components/pseo/HubRelatedLinks";
import { PseoHubFooter } from "@/components/pseo/UtilityCta";
import { LiveApiDemoLazy as LiveApiDemo } from "@/components/seo/LiveApiDemoLazy";
import { buildMetadata } from "@/lib/seo/metadata";
import { webApplication, jsonLdScript } from "@/lib/seo/schema";
import { getQrUseCases } from "@/lib/pseo/data";

export const metadata: Metadata = buildMetadata({
  title: "QR Code Generator API: 200+ Use Cases",
  description: "Generate QR codes for menus, WiFi, events, payments, and more. SVG/PNG output with custom styling.",
  path: "/qr-codes",
});

export default function QrCodesHubPage() {
  const useCases = getQrUseCases(30);
  const schema = webApplication({
    name: "ForgeKit QR Code API",
    description: "Generate QR codes programmatically.",
    path: "/qr-codes",
  });

  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "QR Codes", path: "/qr-codes" }]}
      title="QR Code Generator API"
      tldr="Create trackable QR codes for any use case: restaurant menus, WiFi, events, payments, packaging, and more."
      schemaScript={jsonLdScript(schema)}
      demo={<LiveApiDemo endpoint="/api/v1/qr" fields={[{ name: "data", label: "Data", defaultValue: "https://useforgekit.dev" }]} title="Generate QR code" />}
    >
      <section>
        <h2>QR codes in 2026</h2>
        <p>
          QR codes moved from novelty to infrastructure. Restaurants replaced paper menus, events switched to
          digital tickets, and retailers added scannable product pages. ForgeKit generates high-resolution QR codes
          via API with custom colors, error correction levels, and SVG/PNG output for print and digital use.
        </p>
      </section>

      <section className="mt-8">
        <h2>Use case taxonomy</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {["hospitality", "retail", "events", "marketing", "healthcare", "finance"].map((cat) => (
            <div key={cat}>
              <h3 className="font-semibold capitalize">{cat}</h3>
              <ul className="mt-2 text-sm">
                {useCases.filter((u) => u.category === cat).slice(0, 3).map((u) => (
                  <li key={u.slug}><Link prefetch={false} href={`/qr-codes/${u.slug}`} className="text-muted hover:text-foreground">{u.title}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2>All use cases</h2>
        <ul className="mt-4 columns-2 gap-4 text-sm">
          {getQrUseCases().slice(0, 40).map((u) => (
            <li key={u.slug}><Link prefetch={false} href={`/qr-codes/${u.slug}`} className="text-accent hover:underline">{u.title}</Link></li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2>FAQ</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-semibold">Output formats?</h3><p className="text-muted">PNG, SVG, and base64-encoded JSON.</p></div>
          <div><h3 className="font-semibold">Custom colors?</h3><p className="text-muted">Set foreground and background hex colors.</p></div>
          <div><h3 className="font-semibold">Credits per QR?</h3><p className="text-muted">0.25 credits (1,000 QR codes on the free tier).</p></div>
        </div>
      </section>

      <PseoHubFooter
        primaryHref="/tools/qr"
        primaryLabel="Try the QR generator"
        secondaryLinks={[
          { href: "/docs", label: "API docs" },
          { href: "/signup?ref=qr", label: "Get API key" },
        ]}
      />
      <HubRelatedLinks hub="qr" />
    </PageShell>
  );
}
