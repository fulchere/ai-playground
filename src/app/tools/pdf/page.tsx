import { ToolPage } from "@/components/tools/ToolPage";

export default function PdfToolPage() {
  return (
    <ToolPage
      title="HTML to PDF"
      description="Convert a URL or HTML string to a PDF document."
      endpoint="/api/v1/pdf"
      fields={[
        { name: "url", label: "URL (optional)", placeholder: "https://example.com" },
        { name: "html", label: "HTML (optional)", placeholder: "<html>...</html>" },
      ]}
    />
  );
}
