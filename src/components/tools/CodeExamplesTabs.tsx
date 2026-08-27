"use client";

import { useState } from "react";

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
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("node");

  const code = { node, python, curl }[active];

  return (
    <div className="tool-workspace mt-4 overflow-hidden">
      <div className="flex border-b border-border">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`px-4 py-2 text-sm transition-colors duration-150 ${
              active === tab.id
                ? "border-b border-accent text-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">{code}</pre>
    </div>
  );
}
