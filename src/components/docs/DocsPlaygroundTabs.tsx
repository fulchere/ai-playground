"use client";

import { useState } from "react";
import { ApiPlaygroundLazy } from "@/components/docs/ApiPlaygroundLazy";
import type { ApiPlaygroundProps } from "@/components/docs/ApiPlayground";

export type DocsPlaygroundEntry = ApiPlaygroundProps & {
  id: string;
  label: string;
};

export function DocsPlaygroundTabs({ entries }: { entries: DocsPlaygroundEntry[] }) {
  const [activeId, setActiveId] = useState(entries[0]?.id ?? "");

  const active = entries.find((e) => e.id === activeId) ?? entries[0];
  if (!active) return null;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2">
        {entries.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setActiveId(entry.id)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
              entry.id === active.id
                ? "btn-primary"
                : "border border-border bg-card text-muted hover:text-foreground"
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div className="mt-4">
        <ApiPlaygroundLazy
          key={active.id}
          title={active.title}
          endpoint={active.endpoint}
          method={active.method}
          fields={active.fields}
          responseType={active.responseType}
          allowAnonymous={active.allowAnonymous}
        />
      </div>
    </div>
  );
}
