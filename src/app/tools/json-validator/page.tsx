import { ToolPage } from "@/components/tools/ToolPage";

export default function JsonValidatorToolPage() {
  return (
    <ToolPage
      title="JSON Schema Validator"
      description="Validate JSON against a JSON Schema."
      endpoint="/api/v1/json/validate"
      fields={[
        {
          name: "json",
          label: "JSON",
          type: "json",
          defaultValue: '{"name": "ForgeKit"}',
        },
        {
          name: "schema",
          label: "Schema (optional)",
          type: "json",
          placeholder: '{"type":"object","properties":{"name":{"type":"string"}}}',
        },
      ]}
    />
  );
}
