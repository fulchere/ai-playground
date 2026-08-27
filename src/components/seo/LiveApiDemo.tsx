"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LiveDemoProps = {
  endpoint: string;
  method?: "GET" | "POST";
  fields?: Array<{ name: string; label: string; placeholder?: string; defaultValue?: string }>;
  title?: string;
};

export function LiveApiDemo({
  endpoint,
  method = "POST",
  fields = [{ name: "url", label: "URL", placeholder: "https://example.com", defaultValue: "https://example.com" }],
  title = "Try it live",
}: LiveDemoProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? ""])),
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function run() {
    setLoading(true);
    try {
      const body: Record<string, string> = {};
      for (const f of fields) {
        if (values[f.name]) body[f.name] = values[f.name];
      }
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "POST" ? JSON.stringify(body) : undefined,
      });
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("image")) {
        const blob = await res.blob();
        setResult(URL.createObjectURL(blob));
      } else {
        setResult(JSON.stringify(await res.json(), null, 2));
      }
    } catch {
      setResult("Demo request failed. Sign up for an API key to run live.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="tool-workspace p-6">
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-4 space-y-3">
        {fields.map((f) => (
          <div key={f.name}>
            <Label htmlFor={`demo-${f.name}`}>{f.label}</Label>
            <Input
              id={`demo-${f.name}`}
              value={values[f.name]}
              onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
              placeholder={f.placeholder}
              className="mt-1"
            />
          </div>
        ))}
        <Button onClick={run} disabled={loading} size="sm">
          {loading ? "Running…" : "Run demo"}
        </Button>
      </div>
      {result && (
        <div className="tool-workspace-enter mt-4">
          {result.startsWith("blob:") ||
          result.startsWith("https:") ||
          result.startsWith("data:") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={result} alt="Demo result" className="max-w-full border border-border" />
          ) : (
            <pre className="overflow-x-auto border border-border bg-background p-3 font-mono text-xs">{result}</pre>
          )}
        </div>
      )}
    </div>
  );
}
