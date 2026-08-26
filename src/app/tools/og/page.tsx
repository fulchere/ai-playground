import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { buildMetadata } from "@/lib/seo/metadata";
import { ToolContentShell } from "@/components/tools/ToolContentShell";

const ToolShell = dynamic(() => import("@/components/tools/ToolShell").then((m) => m.ToolShell));

export const metadata: Metadata = buildMetadata({
  title: "OG Image Generator API",
  description: "Generate Open Graph images dynamically via API. JSX templates and PNG output.",
  path: "/tools/og",
});

export default function OgToolPage() {
  return (
    <ToolContentShell
      toolName="OG Image Generator"
      toolSlug="og"
      hubPath="/best-api"
      hubName="Best API"
      description="Generate Open Graph images for social sharing."
      tldr="0.5 credits per OG image. Dynamic JSX templates rendered to PNG."
      codeExamples={{
        node: `await fetch("https://useforgekit.dev/api/v1/og?title=Hello&subtitle=World", { headers: { Authorization: "Bearer fk_live_..." } });`,
        python: `requests.get("https://useforgekit.dev/api/v1/og", params={"title": "Hello"}, headers={"Authorization": "Bearer fk_live_..."})`,
        curl: `curl "https://useforgekit.dev/api/v1/og?title=Hello" -H "Authorization: Bearer fk_live_..."`,
      }}
      faqs={[
        { question: "Custom templates?", answer: "Pass title, subtitle, and theme parameters." },
        { question: "Output size?", answer: "1200×630 PNG optimized for social platforms." },
      ]}
      sections={[
        { title: "Overview", content: <p>Dynamic OG images improve click-through rates on social media and messaging apps.</p> },
        { title: "Use cases", content: <p>Blog posts, product pages, documentation, and programmatic social cards.</p> },
      ]}
    >
      <div className="mt-8">
        <ToolShell title="" description="" endpoint="/api/v1/og" method="GET" fields={[
          { name: "title", label: "Title", defaultValue: "ForgeKit" },
          { name: "subtitle", label: "Subtitle", defaultValue: "Developer APIs" },
        ]} />
      </div>
    </ToolContentShell>
  );
}
