import { createHash } from "node:crypto";
import { APP_URL } from "@/lib/seo/constants";

export type AgentSkillRecord = {
  name: string;
  type: "skill-md";
  description: string;
  url: string;
  digest: string;
};

function sha256Digest(content: string): string {
  return `sha256:${createHash("sha256").update(content).digest("hex")}`;
}

const SKILL_BODIES: Record<string, { description: string; body: string }> = {
  "forgekit-screenshot": {
    description: "Capture website screenshots via ForgeKit REST or MCP",
    body: `---
name: forgekit-screenshot
description: Capture website screenshots via ForgeKit REST or MCP
---

# forgekit-screenshot

Capture full-page or element screenshots from URLs or HTML.

## Endpoint

\`POST ${APP_URL}/api/v1/screenshot\`

## Auth

\`Authorization: Bearer fk_live_...\` or x402 USDC on Base.

## Example

\`\`\`bash
curl -X POST ${APP_URL}/api/v1/screenshot \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"url":"https://example.com","fullPage":true}'
\`\`\`

MCP tool: \`capture_screenshot\`
`,
  },
  "forgekit-ship-pack": {
    description: "Generate agent-readiness files (robots, llms.txt, sitemap) via ShipPack",
    body: `---
name: forgekit-ship-pack
description: Generate agent-readiness files via ShipPack
---

# forgekit-ship-pack

ShipPack generates \`robots.txt\`, \`sitemap.xml\`, \`llms.txt\`, \`ai.txt\`, and a web manifest for a site.

## Endpoint

\`POST ${APP_URL}/api/v1/ship-pack\`

## Example

\`\`\`bash
curl -X POST ${APP_URL}/api/v1/ship-pack \\
  -H "Authorization: Bearer fk_live_..." \\
  -d '{"name":"My App","url":"https://example.com"}'
\`\`\`

MCP tool: \`ship_pack\`
`,
  },
  "link-headers": {
    description: "Discover ForgeKit APIs via RFC 9727 Link headers and api-catalog",
    body: `---
name: link-headers
description: Discover ForgeKit via RFC 9727 Link headers
---

# link-headers

ForgeKit publishes API discovery at \`/.well-known/api-catalog\` (RFC 9727 linkset).

## Steps

1. \`GET ${APP_URL}/.well-known/api-catalog\`
2. Follow \`service-desc\` → \`${APP_URL}/openapi.json\`
3. Follow \`service-doc\` → \`${APP_URL}/docs\`

Response includes \`Link: </.well-known/api-catalog>; rel="api-catalog"\` on catalog routes.
`,
  },
  "auth-md": {
    description: "Obtain ForgeKit API credentials per auth.md agent registration flow",
    body: `---
name: auth-md
description: Obtain ForgeKit API credentials
---

# auth-md

Read \`${APP_URL}/auth.md\` for the full agent registration flow.

## Summary

1. Probe a protected route → \`401\` with RFC 9728 PRM URL
2. Fetch \`/.well-known/oauth-protected-resource\` and \`/.well-known/oauth-authorization-server\`
3. Human completes GitHub OAuth at \`${APP_URL}/signup\`
4. Mint API key via \`POST ${APP_URL}/api/keys\`

Alternate: pay per request with x402 USDC (no account).
`,
  },
  "markdown-negotiation": {
    description: "Request markdown representations via Accept text/markdown on ForgeKit docs",
    body: `---
name: markdown-negotiation
description: Request markdown from ForgeKit documentation routes
---

# markdown-negotiation

Some ForgeKit pages support content negotiation for agents.

## Usage

\`\`\`http
GET ${APP_URL}/auth.md
Accept: text/markdown
\`\`\`

\`auth.md\` is always served as markdown at \`${APP_URL}/auth.md\`.

For API reference, prefer \`${APP_URL}/openapi.json\` and \`${APP_URL}/llms.txt\`.
`,
  },
};

export const AGENT_SKILLS: AgentSkillRecord[] = Object.entries(SKILL_BODIES).map(
  ([name, { description, body }]) => ({
    name,
    type: "skill-md" as const,
    description,
    url: `${APP_URL}/.well-known/agent-skills/${name}/SKILL.md`,
    digest: sha256Digest(body),
  }),
);

export function getAgentSkillsIndex() {
  return {
    $schema:
      "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    version: "0.2.0",
    skills: AGENT_SKILLS,
  };
}

export function getSkillBody(name: string): string | null {
  return SKILL_BODIES[name]?.body ?? null;
}
