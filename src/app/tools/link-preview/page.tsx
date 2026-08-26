import { ToolPage } from "@/components/tools/ToolPage";

export default function LinkPreviewToolPage() {
  return (
    <ToolPage
      title="Link Preview"
      description="Extract Open Graph metadata from any URL."
      endpoint="/api/v1/link-preview"
      fields={[
        { name: "url", label: "URL", placeholder: "https://example.com" },
      ]}
    />
  );
}
