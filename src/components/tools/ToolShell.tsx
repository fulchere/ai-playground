"use client";

import { useCallback, useDeferredValue, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type ToolShellProps = {
  title: string;
  description: string;
  endpoint: string;
  method?: "GET" | "POST";
  defaultBody?: Record<string, unknown>;
  fields: Array<{
    name: string;
    label: string;
    type?: string;
    placeholder?: string;
    defaultValue?: string;
  }>;
  renderPreview?: (result: unknown) => React.ReactNode;
};

export function ToolShell({
  title,
  description,
  endpoint,
  method = "POST",
  defaultBody = {},
  fields,
  renderPreview,
}: ToolShellProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map((f) => [f.name, f.defaultValue ?? ""]),
    ),
  );
  const deferredValues = useDeferredValue(values);
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const body: Record<string, unknown> = { ...defaultBody };
      for (const field of fields) {
        const val = values[field.name];
        if (val) {
          if (field.type === "number") body[field.name] = Number(val);
          else if (field.type === "json") body[field.name] = JSON.parse(val);
          else body[field.name] = val;
        }
      }

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

      const url =
        method === "GET"
          ? `${endpoint}?${new URLSearchParams(
              Object.entries(values).filter(([, v]) => v) as [string, string][],
            )}`
          : endpoint;

      const res = await fetch(url, {
        method,
        headers,
        body: method === "POST" ? JSON.stringify(body) : undefined,
      });

      const contentType = res.headers.get("content-type") ?? "";
      if (contentType.includes("image") || contentType.includes("svg")) {
        const blob = await res.blob();
        setResult(URL.createObjectURL(blob));
      } else {
        setResult(await res.json());
      }

      if (!res.ok) {
        setError(`Error ${res.status}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }, [apiKey, defaultBody, endpoint, fields, method, values]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">{description}</p>

      <div className="mt-8 space-y-4 rounded-xl border border-border bg-card p-6">
        <div>
          <Label htmlFor="api-key">API Key (optional for demo)</Label>
          <Input
            id="api-key"
            type="password"
            placeholder="fk_live_..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="mt-1.5 font-mono"
          />
        </div>

        {fields.map((field) => (
          <div key={field.name}>
            <Label htmlFor={field.name}>{field.label}</Label>
            {field.type === "json" ? (
              <textarea
                id={field.name}
                className="mt-1.5 flex min-h-[120px] w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm"
                placeholder={field.placeholder}
                value={values[field.name]}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [field.name]: e.target.value }))
                }
              />
            ) : (
              <Input
                id={field.name}
                type={field.type ?? "text"}
                placeholder={field.placeholder}
                value={values[field.name]}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [field.name]: e.target.value }))
                }
                className="mt-1.5"
              />
            )}
          </div>
        ))}

        <Button onClick={run} disabled={loading}>
          {loading ? "Running…" : "Run API"}
        </Button>
      </div>

      {error && (
        <p className="mt-4 text-sm text-red-400">{error}</p>
      )}

      {result !== null && (
        <div className="mt-8 rounded-xl border border-border bg-card p-6">
          <h2 className="font-semibold">Result</h2>
          {renderPreview ? (
            renderPreview(result)
          ) : typeof result === "string" && result.startsWith("blob:") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={result} alt="Preview" className="mt-4 max-w-full rounded-lg" />
          ) : (
            <pre className="mt-4 overflow-x-auto rounded-lg bg-background p-4 font-mono text-xs">
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </div>
      )}

      <p className="mt-4 text-xs text-muted">
        Endpoint: <code className="font-mono">{method} {endpoint}</code>
      </p>
    </div>
  );
}
