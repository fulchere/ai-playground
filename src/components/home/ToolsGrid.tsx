import Link from "next/link";

const TOOLS = [
  {
    name: "Screenshot API",
    description: "Full-page or viewport capture from any public URL.",
    href: "/tools/screenshot",
    endpoint: "POST /v1/screenshot",
  },
  {
    name: "PDF Generator",
    description: "HTML or URL to print-ready PDF.",
    href: "/tools/pdf",
    endpoint: "POST /v1/pdf",
  },
  {
    name: "OG Image API",
    description: "Template-driven social cards.",
    href: "/tools/og",
    endpoint: "GET /v1/og",
  },
  {
    name: "QR Code API",
    description: "PNG or SVG output.",
    href: "/tools/qr",
    endpoint: "GET /v1/qr",
  },
  {
    name: "Link Preview",
    description: "Open Graph metadata extraction.",
    href: "/tools/link-preview",
    endpoint: "GET /v1/link-preview",
  },
  {
    name: "JSON Validator",
    description: "Schema validation with detailed errors.",
    href: "/tools/json-validator",
    endpoint: "POST /v1/json/validate",
  },
];

export function ToolsGrid() {
  return (
    <section id="tools" className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.012em]">API surface</h2>
          <p className="mt-2 text-muted">
            Six endpoints, shared auth, unified metering.
          </p>
        </div>

        <div className="mt-10 overflow-x-auto border border-border">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-card text-left">
                <th className="px-4 py-3 font-medium text-muted">Endpoint</th>
                <th className="px-4 py-3 font-medium text-muted">API</th>
                <th className="px-4 py-3 font-medium text-muted">Description</th>
              </tr>
            </thead>
            <tbody>
              {TOOLS.map((tool) => (
                <tr key={tool.name} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-muted">{tool.endpoint}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={tool.href}
                      className="font-medium text-foreground underline-offset-4 hover:text-accent hover:underline"
                    >
                      {tool.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted">{tool.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
