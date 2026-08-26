import { ToolPage } from "@/components/tools/ToolPage";

export default function ScreenshotToolPage() {
  return (
    <ToolPage
      title="Screenshot API"
      description="Capture screenshots of any public URL. Returns a job ID for async processing."
      endpoint="/api/v1/screenshot"
      fields={[
        { name: "url", label: "URL", placeholder: "https://example.com" },
        { name: "width", label: "Width", type: "number", defaultValue: "1280" },
        { name: "height", label: "Height", type: "number", defaultValue: "720" },
      ]}
    />
  );
}
