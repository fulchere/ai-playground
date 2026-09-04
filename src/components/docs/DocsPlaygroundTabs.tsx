"use client";

import { useEffect, useId, useState } from "react";
import { ApiPlaygroundLazy } from "@/components/docs/ApiPlaygroundLazy";
import type { ApiPlaygroundProps } from "@/components/docs/ApiPlayground";

export type DocsPlaygroundEntry = ApiPlaygroundProps & {
  id: string;
  label: string;
};

export function DocsPlaygroundTabs({ entries }: { entries: DocsPlaygroundEntry[] }) {
  const baseId = useId();
  const [activeId, setActiveId] = useState(entries[0]?.id ?? "");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("playground");
    if (fromQuery && entries.some((e) => e.id === fromQuery)) {
      setActiveId(fromQuery);
    }
  }, [entries]);

  const active = entries.find((e) => e.id === activeId) ?? entries[0];
  if (!active) return null;

  return (
    <div className="mt-6">
      <div role="tablist" aria-label="API playground examples" className="flex flex-wrap gap-2">
        {entries.map((entry) => {
          const selected = entry.id === active.id;
          return (
            <button
              key={entry.id}
              id={`${baseId}-tab-${entry.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${entry.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(entry.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
                selected
                  ? "btn-primary"
                  : "border border-border bg-card text-muted hover:text-foreground"
              }`}
            >
              {entry.label}
            </button>
          );
        })}
      </div>
      <div
        id={`${baseId}-panel-${active.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active.id}`}
        className="mt-4"
      >
        <ApiPlaygroundLazy
          key={active.id}
          title={active.title}
          endpoint={active.endpoint}
          method={active.method}
          fields={active.fields}
          defaultBody={active.defaultBody}
          responseType={active.responseType}
          allowAnonymous={active.allowAnonymous}
        />
      </div>
    </div>
  );
}
