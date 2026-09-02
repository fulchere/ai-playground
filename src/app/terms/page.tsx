import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service",
  description: "ForgeKit terms of service for API and dashboard use.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted">Last updated: September 2, 2026</p>

      <div className="prose prose-invert mt-10 max-w-none">
        <p>
          By using ForgeKit APIs, MCP server, or dashboard at{" "}
          <Link href="/">useforgekit.dev</Link>, you agree to these terms.
        </p>

        <h2>Service</h2>
        <p>
          ForgeKit provides developer utility APIs (screenshots, PDFs, OG images, QR
          codes, and related tools) on a credit or pay-per-use (x402) basis.
        </p>

        <h2>Acceptable use</h2>
        <ul>
          <li>Do not use the service for illegal content or harassment.</li>
          <li>Do not attempt to bypass rate limits, billing, or security controls.</li>
          <li>Do not scrape or overload infrastructure beyond documented limits.</li>
          <li>Respect third-party sites when using screenshot or preview features.</li>
        </ul>

        <h2>Accounts and billing</h2>
        <p>
          Free tiers include a one-time starter credit grant at signup. Credit packs are prepaid; x402 micropayments are final once settled on-chain.
        </p>

        <h2>Scanning, verification &amp; scoring services</h2>
        <p>
          ShipPack, ShipVerify, Ship Bundle, and related tools may fetch publicly
          reachable URLs you submit. Results are <strong>automated scores</strong>,
          not certifications, warranties, or guarantees of search ranking, AI
          citation, or compliance. You must have authority to request scans of
          target URLs.
        </p>
        <p>
          ForgeKit disclaims liability for decisions made based on scan output,
          mirroring industry practice for tools such as SSL Labs and
          securityheaders.com.
        </p>

        <h2>Indemnification</h2>
        <p>
          You agree to indemnify ForgeKit against claims arising from your
          unauthorized scanning of third-party sites, misuse of generated files,
          or violation of applicable law.
        </p>

        <h2>Liability</h2>
        <p>
          To the maximum extent permitted by law, ForgeKit&apos;s aggregate
          liability for all claims in any twelve-month period is limited to fees
          you paid to ForgeKit in that period. ForgeKit is not liable for
          indirect, incidental, or consequential damages.
        </p>

        <h2>Availability</h2>
        <p>
          We aim for high availability but provide the service &quot;as is&quot; without
          uptime guarantees unless covered by a separate enterprise agreement.
        </p>

        <h2>Changes</h2>
        <p>
          We may update these terms. Continued use after changes constitutes acceptance.
        </p>

        <h2>Contact</h2>
        <p>
          Questions:{" "}
          <a href="mailto:ops@useforgekit.dev">ops@useforgekit.dev</a>
        </p>
      </div>

      <p className="mt-12 text-sm text-muted">
        See also our <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </main>
  );
}
