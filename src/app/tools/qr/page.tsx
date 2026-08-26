import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { buildMetadata } from "@/lib/seo/metadata";
import { ToolContentShell } from "@/components/tools/ToolContentShell";
import { getQrLinks } from "@/lib/pseo/links";

const ToolShell = dynamic(() => import("@/components/tools/ToolShell").then((m) => m.ToolShell));

export const metadata: Metadata = buildMetadata({
  title: "QR Code Generator API",
  description: "Generate QR codes via REST API. SVG, PNG, custom colors, error correction.",
  path: "/tools/qr",
});

export default function QrToolPage() {
  return (
    <ToolContentShell
      toolName="QR Code Generator"
      toolSlug="qr"
      hubPath="/qr-codes"
      hubName="QR Codes"
      description="Generate QR codes from text or URLs."
      tldr="0.25 credits per QR code. SVG and PNG output with custom styling."
      relatedLinks={getQrLinks("restaurant-menu")}
      codeExamples={{
        node: `await fetch("https://useforgekit.dev/api/v1/qr", { method: "POST", headers: { Authorization: "Bearer fk_live_..." }, body: JSON.stringify({ data: "https://example.com", size: 512 }) });`,
        python: `requests.post("https://useforgekit.dev/api/v1/qr", headers={"Authorization": "Bearer fk_live_..."}, json={"data": "https://example.com"})`,
        curl: `curl -X POST https://useforgekit.dev/api/v1/qr -H "Authorization: Bearer fk_live_..." -d '{"data":"https://example.com"}'`,
      }}
      faqs={[
        { question: "Output formats?", answer: "PNG, SVG, and base64 JSON." },
        { question: "Custom colors?", answer: "Yes — foreground and background hex values." },
      ]}
      sections={[
        { title: "Overview", content: <p>Generate QR codes for menus, WiFi, events, payments, and marketing campaigns via API.</p> },
        { title: "Print guidelines", content: <p>Use error correction level H for print. Minimum 2×2cm for handheld scanning.</p> },
      ]}
    >
      <div className="mt-8">
        <ToolShell title="" description="" endpoint="/api/v1/qr" fields={[
          { name: "data", label: "Data", placeholder: "https://example.com", defaultValue: "https://example.com" },
          { name: "size", label: "Size", type: "number", defaultValue: "512" },
        ]} />
      </div>
    </ToolContentShell>
  );
}
