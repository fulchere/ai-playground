import Link from "next/link";
import type { Metadata } from "next";
import { AEP_CREDIT_WEIGHT, AEP_DISCLAIMER } from "@/lib/evidence/constants";
import { EVIDENCE_PLANS } from "@/lib/evidence/plans";
import { PageShell } from "@/components/seo/PageShell";
import { buildMetadata } from "@/lib/seo/metadata";
import { webApplication, jsonLdScript } from "@/lib/seo/schema";

export const metadata: Metadata = buildMetadata({
  title: "Attested Evidence Packs — Tamper-Evident URL Captures",
  description:
    "Capture a URL into a ZIP with hashes, Ed25519 signature, and RFC 3161 timestamp. Public verify page. Not an affidavit or court guarantee.",
  path: "/evidence",
});

export default function EvidenceLandingPage() {
  const schema = webApplication({
    name: "ForgeKit Attested Evidence Packs",
    description:
      "Tamper-evident URL capture packages with hashes, signatures, and timestamps.",
    path: "/evidence",
  });

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Evidence Packs", path: "/evidence" },
      ]}
      title="ForgeKit Attested Evidence Packs"
      tldr="Tamper-evident captures of a public URL: screenshot, PDF, HTML, headers, hashes, Ed25519 pack-root signature, DigiCert RFC 3161 timestamp, and a public verify link. Integrity of stored bytes — not a legal opinion."
      disclaimer={AEP_DISCLAIMER}
      schemaScript={jsonLdScript(schema)}
      ctaSlot={
        <div className="flex flex-wrap gap-3">
          <Link
            href="/docs?playground=evidence"
            className="pressable btn-primary inline-flex rounded-md px-4 py-2.5 text-sm font-medium"
          >
            Try in playground
          </Link>
          <Link
            href="/dashboard#evidence-plan"
            className="pressable inline-flex rounded-md border border-border px-4 py-2.5 text-sm font-medium hover:bg-card"
          >
            Plans on dashboard
          </Link>
        </div>
      }
    >
      <section>
        <h2>What you get</h2>
        <ul>
          <li>Async API: <code>POST /api/v1/evidence-packs</code> → poll → ZIP + certificate PDF</li>
          <li>Public verify: <code>/verify/&#123;id&#125;</code> against published JWKS</li>
          <li>
            Keys:{" "}
            <a href="/.well-known/forgekit-evidence-keys.json">
              /.well-known/forgekit-evidence-keys.json
            </a>
          </li>
          <li>Artifacts prove integrity of what ForgeKit stored — not website truth or publisher identity</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2>Pricing</h2>
        <p>
          PAYG: <strong>{AEP_CREDIT_WEIGHT} credits</strong> per pack from your prepaid balance.
          Or subscribe for a monthly pack allowance (allowance first, then credits):
        </p>
        <ul>
          {EVIDENCE_PLANS.map((plan) => (
            <li key={plan.id}>
              <strong>{plan.name}</strong> — ${plan.priceUsd}/mo · {plan.packsPerMonth}{" "}
              packs · default {plan.defaultRetentionDays}-day retention
            </li>
          ))}
        </ul>
        <p className="mt-4">
          Subscribe and download from your{" "}
          <Link href="/dashboard">dashboard</Link>.
        </p>
      </section>

      <section className="mt-8">
        <h2>Honest limits</h2>
        <p>
          ForgeKit does not sell affidavits, court opinions, or guarantees of
          admissibility. Hashes and timestamps show that archive bytes were not
          altered after sealing. Use counsel for dispute strategy.
        </p>
      </section>
    </PageShell>
  );
}
