const HEADERS: HeadersInit = {
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=3600",
  "Access-Control-Allow-Origin": "*",
};

export function buildGlamaConnectorJson() {
  return {
    $schema: "https://glama.ai/mcp/schemas/connector.json",
    maintainers: [{ email: "forgekitagentic@agentmail.to" }],
  };
}

export async function GET() {
  return Response.json(buildGlamaConnectorJson(), {
    status: 200,
    headers: HEADERS,
  });
}

export async function HEAD() {
  return new Response(null, { status: 200, headers: HEADERS });
}
