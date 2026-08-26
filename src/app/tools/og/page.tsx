import { ToolPage } from "@/components/tools/ToolPage";

export default function OgToolPage() {
  return (
    <ToolPage
      title="OG Image Generator"
      description="Generate dynamic Open Graph images from templates."
      endpoint="/api/v1/og"
      fields={[
        { name: "title", label: "Title", placeholder: "My Page Title", defaultValue: "Hello ForgeKit" },
        { name: "description", label: "Description", placeholder: "Optional subtitle" },
      ]}
    />
  );
}
