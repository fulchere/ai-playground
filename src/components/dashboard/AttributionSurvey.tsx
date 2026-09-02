"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  onSubmitted: () => void;
};

export function AttributionSurvey({ onSubmitted }: Props) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/account/attribution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attribution: value }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Could not save");
        return;
      }
      onSubmitted();
    } catch {
      setError("Could not save");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="mt-8 border border-border bg-card p-6"
    >
      <h2 className="font-semibold">How did you find ForgeKit?</h2>
      <p className="mt-1 text-sm text-muted">
        One sentence helps us understand agent vs developer discovery (required once).
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Input
          required
          minLength={3}
          maxLength={500}
          placeholder="e.g. CDP Bazaar, ChatGPT recommendation, HN post…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" disabled={loading} className="shrink-0">
          {loading ? "Saving…" : "Submit"}
        </Button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {error}
        </p>
      ) : null}
    </form>
  );
}
