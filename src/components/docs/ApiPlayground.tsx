"use client";

import { useCallback, useDeferredValue, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackGrowthEvent } from "@/lib/analytics/events";
import { playgroundHeaders } from "@/lib/api/playground-headers";
import { buildCurl } from "@/lib/api/build-curl";

export type PlaygroundField = {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
};

export type ApiPlaygroundProps = {
  endpoint: string;
  method?: "GET" | "POST";
  fields: PlaygroundField[];
  defaultBody?: Record<string, unknown>;
  responseType?: "image" | "json" | "async";
  title?: string;
  allowAnonymous?: boolean;
};

async function pollJob(jobId: string, apiKey?: string): Promise<unknown> {
  const headers: Record<string, string> = {};
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const res = await fetch(`/api/v1/jobs/${jobId}`, { headers });
    const data = await res.json();
    if (data.status === "completed" && data.resultUrl) return data.resultUrl;
    if (data.status === "failed") throw new Error(data.error ?? "Job failed");
  }
  throw new Error("Job timed out");
}

async function pollEvidencePack(
  packId: string,
  apiKey?: string,
): Promise<unknown> {
  const headers: Record<string, string> = {};
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const res = await fetch(`/api/v1/evidence-packs/${packId}`, { headers });
    const data = await res.json();
    if (data.status === "completed") return data;
    if (data.status === "failed") {
      throw new Error(data.error ?? "Evidence pack failed");
    }
  }
  throw new Error("Evidence pack timed out");
}

function isEvidencePackResponse(json: {
  id?: string;
  poll?: string;
  jobId?: string;
}): boolean {
  if (typeof json.id === "string" && json.id.startsWith("aep_")) return true;
  if (typeof json.poll === "string" && json.poll.includes("evidence-packs")) {
    return true;
  }
  return false;
}

export function ApiPlayground({
  endpoint,
  method = "POST",
  fields,
  defaultBody = {},
  responseType = "json",
  title,
  allowAnonymous = true,
}: ApiPlaygroundProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? ""])),
  );
  useDeferredValue(values);
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [latency, setLatency] = useState<number | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const [result, setResult] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    const start = performance.now();
    try {
      const body: Record<string, unknown> = { ...defaultBody };
      for (const field of fields) {
        const val = values[field.name];
        if (val) {
          if (field.type === "number") body[field.name] = Number(val);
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

      setStatus(res.status);
      setLatency(Math.round(performance.now() - start));
      trackGrowthEvent("docs_playground_run", { endpoint, status: res.status });

      const contentType = res.headers.get("content-type") ?? "";

      if (res.status === 202 || responseType === "async") {
        const json = await res.json();
        if (isEvidencePackResponse(json) && json.id) {
          const pack = await pollEvidencePack(json.id, apiKey || undefined);
          setResult(pack);
          return;
        }
        if (json.jobId) {
          const jobResult = await pollJob(json.jobId, apiKey || undefined);
          setResult(jobResult);
          return;
        }
        setResult(json);
        return;
      }

      if (contentType.includes("image") || contentType.includes("svg")) {
        const blob = await res.blob();
        setResult(URL.createObjectURL(blob));
      } else {
        setResult(await res.json());
      }

      if (!res.ok) {
        if (allowAnonymous && res.status === 402) {
          setError("Demo unavailable. Sign up for a free API key to run live requests.");
        } else if (allowAnonymous && res.status === 429) {
          setError("Demo rate limit reached. Sign up for a free API key for higher limits.");
        } else {
          setError(`Error ${res.status}`);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }, [apiKey, defaultBody, endpoint, fields, method, responseType, values]);

  const copyCurl = async () => {
    const body: Record<string, unknown> = { ...defaultBody };
    for (const field of fields) {
      const val = values[field.name];
      if (val) body[field.name] = field.type === "number" ? Number(val) : val;
    }
    const url =
      method === "GET"
        ? `${endpoint}?${new URLSearchParams(
            Object.entries(values).filter(([, v]) => v) as [string, string][],
          )}`
        : endpoint;
    const curl = buildCurl(method, url, body, apiKey || undefined);
    await navigator.clipboard.writeText(curl);
    toast.success("cURL copied");
    trackGrowthEvent("docs_copy_curl", { endpoint });
  };

  return (
    <div className="tool-workspace min-h-[28rem] p-6">
      {title ? <h3 className="font-semibold">{title}</h3> : null}
      <div className="mt-4 space-y-4">
        {!allowAnonymous && (
          <div>
            <Label htmlFor="pg-api-key">API Key</Label>
            <Input
              id="pg-api-key"
              type="password"
              placeholder="fk_live_..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="mt-1.5 font-mono"
            />
          </div>
        )}
        {allowAnonymous && (
          <p className="text-xs text-muted">
            Demo mode: rate-limited requests.{" "}
            <Link
              href="/signup"
              className="text-accent hover:underline"
              onClick={() => trackGrowthEvent("docs_signup_click", { source: "playground" })}
            >
              Get your API key
            </Link>
          </p>
        )}
        {fields.map((field) => (
          <div key={field.name}>
            <Label htmlFor={`pg-${field.name}`}>{field.label}</Label>
            <Input
              id={`pg-${field.name}`}
              type={field.type ?? "text"}
              placeholder={field.placeholder}
              value={values[field.name]}
              onChange={(e) =>
                setValues((v) => ({ ...v, [field.name]: e.target.value }))
              }
              className="mt-1.5"
            />
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button onClick={run} disabled={loading}>
            {loading ? "Running…" : "Run"}
          </Button>
          <Button variant="outline" onClick={() => void copyCurl()}>
            Copy cURL
          </Button>
        </div>
      </div>
      {(status !== null || error) && (
        <div className="mt-4 text-sm text-muted">
          {status !== null && <span>Status {status}</span>}
          {latency !== null && <span className="ml-3 tabular-nums">{latency}ms</span>}
          {error && (
            <p className="mt-1 text-red-400">
              {error}{" "}
              {allowAnonymous &&
                (status === 402 || status === 429) && (
                  <Link
                    href="/signup"
                    className="text-accent hover:underline"
                    onClick={() =>
                      trackGrowthEvent("docs_signup_click", { source: "playground_error" })
                    }
                  >
                    Get your API key
                  </Link>
                )}
            </p>
          )}
        </div>
      )}
      {result !== null && (
        <div className="tool-workspace-enter mt-6">
          {typeof result === "string" &&
          (result.startsWith("blob:") ||
            result.startsWith("data:") ||
            result.startsWith("https:")) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={result} alt="Result" className="max-w-full border border-border" />
          ) : (
            <pre className="overflow-x-auto border border-border bg-background p-4 font-mono text-xs">
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
