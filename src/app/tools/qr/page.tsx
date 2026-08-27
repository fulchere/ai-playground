import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { ToolContentShell } from "@/components/tools/ToolContentShell";
import { ToolShellLazy } from "@/components/tools/ToolShellLazy";
import { getQrLinks } from "@/lib/pseo/links";

export const metadata: Metadata = buildMetadata({
  title: "QR Code Generator API",
  description: "Generate QR codes via REST API. SVG, PNG, custom colors, error correction.",
  path: "/tools/qr",
});

export default async function QrToolPage() {
  const relatedLinks = await getQrLinks("restaurant-menu");
  return (
    <ToolContentShell
      toolName="QR Code Generator"
      toolSlug="qr"
      hubPath="/qr-codes"
      hubName="QR Codes"
      description="Generate QR codes from text or URLs."
      tldr="0.25 credits per QR code. SVG and PNG output with custom styling."
      relatedLinks={relatedLinks}
      codeExamples={{
        node: `await fetch("https://useforgekit.dev/api/v1/qr", { method: "POST", headers: { Authorization: "Bearer fk_live_..." }, body: JSON.stringify({ data: "https://example.com", size: 512 }) });`,
        python: `requests.post("https://useforgekit.dev/api/v1/qr", headers={"Authorization": "Bearer fk_live_..."}, json={"data": "https://example.com"})`,
        curl: `curl -X POST https://useforgekit.dev/api/v1/qr -H "Authorization: Bearer fk_live_..." -d '{"data":"https://example.com"}'`,
      }}
      faqs={[
        { question: "Output formats?", answer: "PNG, SVG, and base64 JSON." },
        { question: "Custom colors?", answer: "Yes. Foreground and background hex values." },
      ]}
      sections={[
        { title: "Overview", content: <p>Generate QR codes for menus, WiFi, events, payments, and marketing campaigns via API.</p> },
        { title: "Print guidelines", content: <p>Use error correction level H for print. Minimum 2×2cm for handheld scanning.</p> },
      ]}
    >
      <ToolShellLazy title="" description="" endpoint="/api/v1/qr" fields={[
          { name: "data", label: "Data", placeholder: "https://example.com", defaultValue: "https://example.com" },
          { name: "size", label: "Size", type: "number", defaultValue: "512" },
        ]} />
    </ToolContentShell>
  );
}
