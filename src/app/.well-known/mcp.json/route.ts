const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";

export async function GET() {
  return Response.json({
    mcpServers: {
      forgekit: {
        url: `${APP_URL}/mcp`,
        name: "ForgeKit",
        description: "Developer utility APIs for AI agents",
        transport: "streamable-http",
      },
    },
  });
}
