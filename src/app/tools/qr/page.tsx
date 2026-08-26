import { ToolPage } from "@/components/tools/ToolPage";

export default function QrToolPage() {
  return (
    <ToolPage
      title="QR Code Generator"
      description="Generate QR codes as PNG or SVG."
      endpoint="/api/v1/qr"
      fields={[
        { name: "data", label: "Data", placeholder: "https://forgekit.dev", defaultValue: "https://forgekit.dev" },
        { name: "size", label: "Size", type: "number", defaultValue: "256" },
      ]}
    />
  );
}
