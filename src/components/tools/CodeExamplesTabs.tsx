"use client";

import { useId, useState } from "react";

type CodeExamplesTabsProps = {
  node: string;
  python: string;
  curl: string;
};

const TABS = [
  { id: "node", label: "Node.js" },
  { id: "python", label: "Python" },
  { id: "curl", label: "cURL" },
] as const;

export function CodeExamplesTabs({ node, python, curl }: CodeExamplesTabsProps) {
  const baseId = useId();
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("node");

  const code = { node, python, curl }[active];

  return (
    <div className="tool-workspace mt-4 overflow-hidden">
      <div role="tablist" aria-label="Code examples" className="flex border-b border-border">
        {TABS.map((tab) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              className={`px-4 py-2 text-sm transition-colors duration-150 ${
                selected
                  ? "border-b border-accent text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <pre
        id={`${baseId}-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        className="overflow-x-auto p-4 font-mono text-xs leading-relaxed"
      >
        {code}
      </pre>
    </div>
  );
}
