import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "ForgeKit privacy policy - how we collect and use data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted">Last updated: September 2, 2026</p>

      <div className="prose prose-invert mt-10 max-w-none">
        <p>
          ForgeKit (&quot;we&quot;, &quot;us&quot;) operates{" "}
          <Link href="/">useforgekit.dev</Link>, a developer utility API platform.
          This policy describes how we handle personal and usage data.
        </p>

        <h2>Information we collect</h2>
        <ul>
          <li>
            <strong>Account data:</strong> GitHub OAuth profile (name, email, avatar)
            when you sign up.
          </li>
          <li>
            <strong>API usage:</strong> Request metadata (endpoint, timestamps, credit
            consumption) for billing and rate limiting.
          </li>
          <li>
            <strong>Payment data:</strong> Stripe customer IDs, payment method references, and purchase history.
            We do not store full card numbers.
          </li>
          <li>
            <strong>Support email:</strong> Messages sent to{" "}
            <a href="mailto:ops@useforgekit.dev">ops@useforgekit.dev</a> or{" "}
            <a href="mailto:hello@useforgekit.dev">hello@useforgekit.dev</a>.
          </li>
        </ul>

        <h2>How we use data</h2>
        <ul>
          <li>Provide and improve API services, dashboards, and billing.</li>
          <li>Prevent abuse, fraud, and security incidents.</li>
          <li>Send product emails you opt into (lifecycle, usage alerts).</li>
          <li>Comply with legal obligations.</li>
        </ul>

        <h2>Third-party services</h2>
        <p>
          Stripe (payments), Resend (email), and first-party analytics. The site is
          self-hosted on a private server behind Cloudflare (CDN/DNS), and the
          database and authentication run on that server.
          Each has its own privacy policy.
        </p>

        <h2>Scanning &amp; third-party content</h2>
        <p>
          When you use ShipVerify, Ship Bundle, link preview, screenshot, or PDF
          features, we may fetch URLs you submit and temporarily store derived
          metadata (titles, scores, headers) for up to <strong>30 days</strong> for
          abuse prevention, support, and product improvement. We do not sell scanned
          content.
        </p>

        <h2>Data retention</h2>
        <p>
          Account and usage logs are retained while your account is active.
          Third-party scan metadata is deleted on a rolling 30-day basis unless
          required for billing disputes or legal holds. You may request deletion by
          emailing{" "}
          <a href="mailto:ops@useforgekit.dev">ops@useforgekit.dev</a>.
        </p>

        <h2>Your rights</h2>
        <p>
          Depending on jurisdiction, you may request access, correction, or deletion
          of personal data. Contact us at{" "}
          <a href="mailto:ops@useforgekit.dev">ops@useforgekit.dev</a>.
        </p>

        <h2>Contact</h2>
        <p>
          ForgeKit ·{" "}
          <a href="mailto:ops@useforgekit.dev">ops@useforgekit.dev</a>
        </p>
      </div>

      <p className="mt-12 text-sm text-muted">
        See also our <Link href="/terms">Terms of Service</Link>.
      </p>
    </main>
  );
}
