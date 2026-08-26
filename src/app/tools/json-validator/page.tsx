import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { buildMetadata } from "@/lib/seo/metadata";
import { ToolContentShell } from "@/components/tools/ToolContentShell";

const ToolShell = dynamic(() => import("@/components/tools/ToolShell").then((m) => m.ToolShell));

export const metadata: Metadata = buildMetadata({
  title: "JSON Schema Validator API",
  description: "Validate JSON documents against JSON Schema via REST API.",
  path: "/tools/json-validator",
});

export default function JsonValidatorToolPage() {
  return (
    <ToolContentShell
      toolName="JSON Schema Validator"
      toolSlug="json-validator"
      hubPath="/best-api"
      hubName="Best API"
      description="Validate JSON against a JSON Schema."
      tldr="0.5 credits per validation. Supports JSON Schema draft 2020-12."
      codeExamples={{
        node: `await fetch("https://useforgekit.dev/api/v1/json/validate", { method: "POST", headers: { Authorization: "Bearer fk_live_..." }, body: JSON.stringify({ data: {}, schema: {} }) });`,
        python: `requests.post("https://useforgekit.dev/api/v1/json/validate", json={"data": {}, "schema": {}}, headers={"Authorization": "Bearer fk_live_..."})`,
        curl: `curl -X POST https://useforgekit.dev/api/v1/json/validate -d '{"data":{},"schema":{}}' -H "Authorization: Bearer fk_live_..."`,
      }}
      faqs={[
        { question: "Which schema drafts?", answer: "JSON Schema draft 2020-12 and draft-07." },
        { question: "Max payload size?", answer: "1 MB for both data and schema." },
      ]}
      sections={[
        { title: "Overview", content: <p>Validate API payloads, configuration files, and agent outputs against JSON Schema.</p> },
        { title: "Agent use cases", content: <p>Validate LLM-generated JSON before processing in agent workflows.</p> },
      ]}
    >
      <div className="mt-8">
        <ToolShell title="" description="" endpoint="/api/v1/json/validate" fields={[
          { name: "data", label: "JSON Data", type: "json", defaultValue: "{}" },
          { name: "schema", label: "JSON Schema", type: "json", defaultValue: "{}" },
        ]} />
      </div>
    </ToolContentShell>
  );
}
