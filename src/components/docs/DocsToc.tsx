const SECTIONS = [
  { id: "authentication", label: "Authentication" },
  { id: "playground", label: "Playground" },
  { id: "endpoints", label: "Endpoints" },
  { id: "mcp", label: "MCP server" },
] as const;

export function DocsToc() {
  return (
    <nav aria-label="On this page" className="mt-8 rounded-lg border border-border bg-card p-4">
      <p className="ui-label">On this page</p>
      <ol className="mt-2 space-y-1 text-sm">
        {SECTIONS.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className="text-muted underline-offset-4 hover:text-foreground hover:underline"
            >
              {section.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
