"use client";

import { useCallback, useDeferredValue, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackGrowthEvent } from "@/lib/analytics/events";
import { playgroundHeaders } from "@/lib/api/playground-headers";

export type ToolShellProps = {
  title: string;
  description: string;
  endpoint: string;
  method?: "GET" | "POST";
  defaultBody?: Record<string, unknown>;
  toolName?: string;
  fields: Array<{
    name: string;
    label: string;
    type?: string;
    placeholder?: string;
    defaultValue?: string;
  }>;
  renderPreview?: (result: unknown) => React.ReactNode;
  asyncJob?: boolean;
};

async function pollJob(jobId: string, apiKey?: string): Promise<string> {
  const headers: Record<string, string> = {};
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const res = await fetch(`/api/v1/jobs/${jobId}`, { headers });
    const data = await res.json();
    if (data.status === "completed" && data.resultUrl) return data.resultUrl as string;
    if (data.status === "failed") throw new Error(data.error ?? "Job failed");
  }
  throw new Error("Job timed out");
}

export function ToolShell({
  title,
  description,
  endpoint,
  method = "POST",
  defaultBody = {},
  toolName = "tool",
  fields,
  renderPreview,
  asyncJob = false,
}: ToolShellProps) {
  const embedded = !title && !description;
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map((f) => [f.name, f.defaultValue ?? ""]),
    ),
  );
  useDeferredValue(values);
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<unknown>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    setShareUrl(null);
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
      playgroundHeaders(headers, apiKey);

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

      if (res.status === 202 || asyncJob) {
        const json = await res.json();
        if (json.jobId) {
          const jobResult = await pollJob(json.jobId, apiKey || undefined);
          setResult(jobResult);
          await createShare(jobResult, "application/octet-stream");
          return;
        }
        setResult(json);
      } else if (contentType.includes("image") || contentType.includes("svg")) {
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        setResult(objectUrl);
        const reader = new FileReader();
        reader.onloadend = async () => {
          const data = reader.result as string;
          await createShare(data, blob.type);
        };
        reader.readAsDataURL(blob);
      } else {
        const json = await res.json();
        setResult(json);
        await createShare(JSON.stringify(json), "application/json");
      }

      if (!res.ok) {
        setError(`Error ${res.status}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }, [apiKey, asyncJob, defaultBody, endpoint, fields, method, values]);

  async function createShare(data: string, mime: string) {
    try {
      const res = await fetch("/api/v1/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: toolName, mime, data }),
      });
      if (res.ok) {
        const json = await res.json();
        setShareUrl(json.shareUrl);
        trackGrowthEvent("share_result_created", { tool: toolName });
      }
    } catch {
      /* share optional */
    }
  }

  async function copyShareLink() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    const { toast } = await import("sonner");
    toast.success("Share link copied");
  }

  const workspace = (
    <div className="tool-workspace p-6">
      <div className="space-y-4">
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
                className="mt-1.5 flex min-h-[120px] w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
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
        <p role="alert" className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}

      {result !== null && (
        <div className="mt-6 border-t border-border pt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Result</h2>
            {shareUrl ? (
              <Button variant="outline" size="sm" onClick={() => void copyShareLink()}>
                Copy share link
              </Button>
            ) : null}
          </div>
          {shareUrl ? (
            <p className="mt-2 truncate font-mono text-xs text-muted">{shareUrl}</p>
          ) : null}
          {renderPreview ? (
            renderPreview(result)
          ) : typeof result === "string" &&
            (result.startsWith("blob:") ||
              result.startsWith("data:") ||
              result.startsWith("https:")) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={result} alt="Preview" className="mt-4 max-w-full border border-border" />
          ) : (
            <pre className="mt-4 overflow-x-auto border border-border bg-background p-4 font-mono text-xs">
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
          {endpoint.includes("screenshot") ? (
            <p className="mt-4 text-sm text-muted">
              Need a tamper-evident capture pack?{" "}
              <Link
                href="/docs?playground=evidence"
                className="text-accent hover:underline"
                onClick={() =>
                  trackGrowthEvent("aep_upsell_click", {
                    source: "tool_screenshot",
                  })
                }
              >
                Create an Evidence Pack
              </Link>{" "}
              (10 credits) — hashes + timestamp, not an affidavit.
            </p>
          ) : null}
        </div>
      )}

      <p className="mt-6 font-mono text-xs text-muted">
        {method} {endpoint}
      </p>
    </div>
  );

  if (embedded) {
    return workspace;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      {title && <h1 className="text-3xl font-semibold">{title}</h1>}
      {description && <p className="mt-2 text-muted">{description}</p>}
      <div className={title || description ? "mt-8" : ""}>{workspace}</div>
    </div>
  );
}
